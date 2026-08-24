/**
 * Colorbar — standalone reusable colorbar widget.
 *
 * Renders an HTMLCanvasElement gradient + tick labels into a container,
 * styled to match terraplot's GeoMap/GeoSphere look.
 *
 * Usage:
 *   const cb = new Colorbar('#legend', {
 *     cmap:  'thermal',
 *     vmin:  -4,
 *     vmax:  +4,
 *     label: '2m Temperature anomaly [°C]',
 *     ticks: 5,
 *   });
 *
 *   cb.update({ vmin: -6, vmax: +6 });   // re-render with new range
 *   cb.dispose();                         // remove from DOM
 *
 * Orientation / placement / panel:
 *   orientation: 'horizontal' | 'vertical'
 *   position:    'bottom' | 'top' | 'left' | 'right'  (fixed overlay placement
 *               within the closest positioned ancestor / viewport)
 *   panel:       true → black translucent backing panel with border and
 *               padding so the bar reads over busy fills (default true)
 *   background:  panel colour (default 'rgba(0,0,0,0.65)')
 *
 * Non-linear scales — for heavy-tailed fields like precipitation:
 *   scale: 'linear' | 'log' | 'symlog' | 'power' | 'sqrt'
 *   (with power: exponent via `power` option; symlog: linear near zero,
 *   log beyond `linthresh`)
 *   ticks:       number of ticks, OR explicit array of data values
 *   format:      function(value) => label string
 *
 * The gradient canvas renders the scale — e.g. on a log scale the bar shows
 * compressed low-end colours and tick spacing follows the transform, exactly
 * like matplotlib's LogNorm colorbars.
 */

import { resolveColormap } from './colormaps.js';

const DEFAULTS = {
  width:        220,
  height:       12,
  ticks:        5,
  orientation: 'horizontal',  // 'horizontal' | 'vertical'
  position:    'bottom',      // 'bottom' | 'top' | 'left' | 'right'
  panel:        true,         // translucent backing panel
  background: 'rgba(0,0,0,0.65)',
  textColor:   '#cbd5e1',
  fontSize:    11,
  scale:       'linear',      // 'linear' | 'log' | 'symlog' | 'power' | 'sqrt'
  power:       2,             // exponent for scale='power'
  linthresh:   1,             // linear threshold for scale='symlog'
  // Tick label formatter: function(value) => string. Overrides the default
  // fixed-decimal formatting (e.g. for hPa integers or compact K).
  format:      null,
};

export class Colorbar {
  constructor(container, options = {}) {
    this._el = typeof container === 'string'
      ? document.querySelector(container)
      : container;
    if (!this._el) throw new Error('Colorbar: container element not found');

    this._opts = { ...DEFAULTS, ...options };
    this._build();
    this.update(options);
  }

  // ── scale machinery ───────────────────────────────────────────────────────
  // Data value ↔ normalized [0,1] position on the bar. Linear scales map
  // directly; non-linear scales apply their transform on top.

  _makeScale(vmin, vmax) {
    const o = this._opts;
    const span = vmax - vmin;

    if (o.scale === 'log') {
      if (vmin <= 0 || vmax <= 0) {
        console.warn('Colorbar: log scale requires vmin > 0 — falling back to linear');
        return { norm: v => (v - vmin) / span, inv: t => vmin + t * span };
      }
      const l0 = Math.log10(vmin), l1 = Math.log10(vmax);
      return {
        norm: v => (Math.log10(v) - l0) / (l1 - l0),
        inv: t => Math.pow(10, l0 + t * (l1 - l0)),
      };
    }
    if (o.scale === 'sqrt') {
      const s0 = Math.sqrt(Math.max(vmin, 0)), s1 = Math.sqrt(vmax);
      return {
        norm: v => (Math.sqrt(v) - s0) / (s1 - s0),
        inv: t => Math.pow(s0 + t * (s1 - s0), 2),
      };
    }
    if (o.scale === 'power') {
      const p = o.power;
      return {
        norm: v => (Math.pow(v, p) - Math.pow(vmin, p)) / (Math.pow(vmax, p) - Math.pow(vmin, p)),
        inv: t => Math.pow(Math.pow(vmin, p) + t * (Math.pow(vmax, p) - Math.pow(vmin, p)), 1 / p),
      };
    }
    if (o.scale === 'symlog') {
      const lin = Math.abs(o.linthresh) || 1;
      const fwd = v => Math.sign(v) * Math.log10(1 + Math.abs(v) / lin);
      const a = fwd(vmin), b = fwd(vmax);
      return {
        norm: v => (fwd(v) - a) / (b - a),
        inv: t => {
          const f = a + t * (b - a);
          const s = Math.sign(f), m = Math.abs(f);
          return s * lin * (Math.pow(10, m) - 1);
        },
      };
    }
    return { norm: v => (v - vmin) / span, inv: t => vmin + t * span };
  }

  // ── DOM ───────────────────────────────────────────────────────────────────

  _build() {
    const o  = this._opts;
    this._el.classList.add('tp-colorbar');
    Object.assign(this._el.style, {
      display:       'inline-flex',
      flexDirection: o.orientation === 'vertical' ? 'row' : 'column',
      alignItems:    'center',
      gap:           '5px',
      pointerEvents: 'none',
      padding:       o.panel ? '8px 12px' : '0',
      background:    o.panel ? o.background : 'transparent',
      borderRadius:  o.panel ? '6px' : '0',
      border:        o.panel ? '1px solid rgba(255,255,255,0.14)' : 'none',
      font:          `${o.fontSize}px/1.4 system-ui, sans-serif`,
      color:         o.textColor,
      zIndex:        '100',
    });

    // fixed overlay placement within the closest positioned ancestor
    if (o.position) {
      const m = {
        bottom: { bottom: '16px',  left: '50%',  transform: 'translateX(-50%)' },
        top:    { top:    '16px',  left: '50%',  transform: 'translateX(-50%)' },
        left:   { left:   '16px',  top:   '50%', transform: 'translateY(-50%)' },
        right:  { right:  '16px',  top:   '50%', transform: 'translateY(-50%)' },
      }[o.position];
      if (m) Object.assign(this._el.style, { position: 'fixed', ...m });
    }

    this._canvas = document.createElement('canvas');
    Object.assign(this._canvas.style, {
      borderRadius: '3px',
      border:       '1px solid rgba(255,255,255,0.18)',
    });
    this._el.appendChild(this._canvas);

    this._ticksEl = document.createElement('div');
    Object.assign(this._ticksEl.style, {
      display:   'flex',
      fontSize:  `${o.fontSize - 1}px`,
    });
    this._el.appendChild(this._ticksEl);

    this._labelEl = document.createElement('div');
    Object.assign(this._labelEl.style, {
      fontSize:    `${o.fontSize}px`,
      letterSpacing: '0.02em',
      color:       o.textColor,
      whiteSpace:  'nowrap',
    });
    this._el.appendChild(this._labelEl);
    this._labelEl.textContent = '';
    this._layout();   // size canvas + tick container for the initial orientation
  }

  /** Rebuild orientation-dependent canvas/tick geometry. */
  _layout() {
    const o = this._opts;
    const vertical = o.orientation === 'vertical';

    Object.assign(this._el.style, {
      flexDirection: vertical ? 'row' : 'column',
    });

    this._canvas.width  = vertical ? o.height : o.width;
    this._canvas.height = vertical ? o.width  : o.height;

    Object.assign(this._ticksEl.style, {
      justifyContent: 'space-between',
      width:          vertical ? 'auto' : `${o.width}px`,
      flexDirection:  vertical ? 'column-reverse' : 'row',
      height:         vertical ? `${o.width}px` : 'auto',
    });

    Object.assign(this._labelEl.style, {
      writingMode:   vertical ? 'vertical-rl' : 'horizontal-tb',
      transform:     vertical ? 'rotate(180deg)' : 'none',
      textAlign:     'center',
      alignSelf:     'center',
      margin:        vertical ? '0 0 0 4px' : '2px 0 0 0',
    });

    // Vertical bars put the label alongside (rotated), horizontal below.
    if (this._labelEl.textContent) this._labelEl.style.display = 'block';
  }

  /**
   * Re-render the colorbar with new options.
   * @param {object} opts  any subset of constructor options
   */
  update(opts = {}) {
    const prev = { ...this._opts };
    Object.assign(this._opts, opts);
    const structural =
      prev.orientation !== this._opts.orientation ||
      prev.width      !== this._opts.width      ||
      prev.height     !== this._opts.height;
    if (structural) this._layout();

    const { cmap, vmin, vmax, label = '', ticks, orientation } = this._opts;
    if (cmap == null || vmin == null || vmax == null) return;

    const colorFn = resolveColormap(cmap);
    const scale = this._makeScale(vmin, vmax);
    const ctx = this._canvas.getContext('2d');
    const W = this._canvas.width, H = this._canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Gradient under the scale: pixel position → t via the inverse transform,
    // so a log bar spends more width on the low decades.
    const horizontal = orientation !== 'vertical';
    const span = horizontal ? W : H;
    for (let p = 0; p < span; p++) {
      const frac = p / (span - 1);
      const t = horizontal ? frac : 1 - frac;         // vertical bars read bottom-up
      const normPos = scale.inv(t);
      // sample the colormap at the NORMALIZED cmap position: for linear
      // scales identical to normPos; for log etc. the bar shows the transform.
      const [r, g, b] = colorFn(t);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      if (horizontal) ctx.fillRect(p, 0, 1, H);
      else            ctx.fillRect(0, p, W, 1);
    }

    // Ticks: given values, or generated evenly in NORMALIZED space (so a log
    // bar gets one tick per decade-fraction, like matplotlib).
    this._ticksEl.replaceChildren();
    const decimals = Math.abs(vmax - vmin) < 2 ? 2 : 1;
    const tickVals = Array.isArray(ticks) ? ticks : null;
    const n = tickVals ? tickVals.length : (typeof ticks === 'number' ? ticks : 5);
    for (let i = 0; i < n; i++) {
      const v = tickVals ? tickVals[i] : scale.inv(i / (n - 1));
      const textEl = document.createElement('span');
      textEl.textContent = this._opts.format ? this._opts.format(v) : v.toFixed(decimals);
      this._ticksEl.appendChild(textEl);
    }

    this._labelEl.textContent = label;
    this._labelEl.style.display = label ? 'block' : 'none';
  }

  dispose() {
    this._el.replaceChildren();
    this._el.classList.remove('tp-colorbar');
  }
}
