/**
 * Playback controls for an animate() handle: a play/pause button, a time
 * slider and a readout of the current frame's label.
 *
 *   const anim = globe.animate(frames, { type: 'contourf' });
 *   new AnimationControls('#controls', anim);
 *
 * The slider is a native range input, so it is keyboard operable and announces
 * the frame label (aria-valuetext). Users who prefer reduced motion get the
 * animation paused on its first frame.
 */
import { escapeHtml } from './format.js';

const DEFAULTS = {
  label:      'Forecast time',  // accessible name of the slider
  position:   'bottom-left',    // 'bottom-left' | 'bottom' | 'top-left' | null (inline)
  background: 'rgba(0,0,0,0.65)',
  textColor:  '#e2e8f0',
  accent:     '#60a5fa',
  width:      '18rem',
};

const PLACEMENT = {
  'bottom-left': { left: '1rem', bottom: '1rem' },
  'bottom':      { left: '50%', bottom: '1rem', transform: 'translateX(-50%)' },
  'top-left':    { left: '1rem', top: '1rem' },
};

export class AnimationControls {
  #anim;
  #el;
  #button;
  #slider;
  #readout;
  #unsubscribe;

  constructor(container, animation, options = {}) {
    const el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el) throw new Error('AnimationControls: container element not found');
    const o = { ...DEFAULTS, ...options };
    this.#anim = animation;
    this.#el = el;

    el.classList.add('tp-anim-controls');
    Object.assign(el.style, {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem 0.6rem',
      width: o.width, padding: '0.5rem 0.7rem', borderRadius: '8px',
      background: o.background, color: o.textColor,
      border: '1px solid rgba(255,255,255,0.14)',
      font: '0.8rem/1.3 system-ui, sans-serif', zIndex: '120',
    });
    if (o.position) Object.assign(el.style, { position: 'fixed', ...PLACEMENT[o.position] });

    el.innerHTML = `
      <button type="button" class="tp-anim-toggle"></button>
      <input type="range" class="tp-anim-slider" min="0" max="${animation.length - 1}" step="1"
             aria-label="${escapeHtml(o.label)}">
      <span class="tp-anim-readout" aria-hidden="true"></span>`;
    this.#button = el.querySelector('.tp-anim-toggle');
    this.#slider = el.querySelector('.tp-anim-slider');
    this.#readout = el.querySelector('.tp-anim-readout');

    Object.assign(this.#button.style, {
      font: 'inherit', color: 'inherit', cursor: 'pointer', minWidth: '4.2rem',
      padding: '0.15rem 0.6rem', borderRadius: '4px',
      background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.25)',
    });
    Object.assign(this.#slider.style, { flex: '1', minWidth: '6rem', accentColor: o.accent, cursor: 'pointer' });
    Object.assign(this.#readout.style, { flexBasis: '100%', fontVariantNumeric: 'tabular-nums' });

    this.#button.addEventListener('click', () => animation.toggle());
    this.#slider.addEventListener('input', () => {
      const frame = Number(this.#slider.value);   // read before pause() re-syncs the slider
      animation.pause();
      animation.seek(frame);
    });

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) animation.pause();
    this.#unsubscribe = animation.subscribe(() => this.#sync());
    this.#sync();
  }

  #sync() {
    const anim = this.#anim;
    const label = anim.labels[anim.frame] ?? '';
    this.#button.textContent = anim.playing ? 'Pause' : 'Play';
    this.#slider.value = String(anim.frame);
    this.#slider.setAttribute('aria-valuetext', label);
    this.#readout.textContent = label;
  }

  dispose() {
    this.#unsubscribe();
    this.#el.replaceChildren();
    this.#el.classList.remove('tp-anim-controls');
  }
}
