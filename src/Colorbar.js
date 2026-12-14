/**
 * Colorbar — a standalone colorbar widget, styled to match GeoMap/GeoSphere.
 *
 *   const cb = new Colorbar('#legend', {
 *     cmap: 'RdBu_r', vmin: -4, vmax: 4,
 *     label: '2 m temperature anomaly [°C]',
 *   });
 *   cb.update({ vmin: -6, vmax: 6 });
 *   cb.dispose();
 *
 * Options
 *   cmap, vmin, vmax   colour scale (as passed to the field layer)
 *   scale, power, linthresh
 *                      non-linear scale — 'linear' | 'log' | 'symlog' |
 *                      'power' | 'sqrt' — shared with the field layers, so a
 *                      bar with the same options matches the map
 *   levels             band count or explicit edges: draws discrete bands like
 *                      a contourf colorbar; leave unset for a continuous bar
 *   spacing            banded bars: 'uniform' (default) gives every band the
 *                      same length, as matplotlib does; 'proportional' sizes
 *                      them by value
 *   ticks              tick count (round values are chosen) or explicit values,
 *                      each placed at its position on the bar
 *   format             tick label format: '.Nf', '.Ng', 'd', '.N%' or a
 *                      function(value) → string; by default just enough
 *                      decimals to tell the ticks apart
 *   label              title text
 *   orientation        'horizontal' | 'vertical'
 *   position           'bottom' | 'top' | 'left' | 'right' (fixed overlay), or
 *                      null to stay in the normal flow of the container
 *   width, height      bar length and thickness in px
 *   panel, background, textColor, fontSize
 */
import { resolveColormap } from './colormaps.js';
import { makeNorm, levelThresholds, bandEdges, bandColor, bandIndex } from './norm.js';
import { makeFormatter, niceTicks, logTicks } from './format.js';

const DEFAULTS = {
  width:       220,
  height:      12,
  ticks:       5,
  orientation: 'horizontal',
  position:    'bottom',
  panel:       true,
  background:  'rgba(0,0,0,0.65)',
  textColor:   '#cbd5e1',
  fontSize:    11,
  scale:       'linear',
  power:       2,
  linthresh:   1,
  levels:      null,
  spacing:     'uniform',
  format:      null,
  label:       '',
};

const PLACEMENT = {
  bottom: { bottom: '16px', left: '50%', transform: 'translateX(-50%)' },
  top:    { top: '16px',    left: '50%', transform: 'translateX(-50%)' },
  left:   { left: '16px',   top: '50%',  transform: 'translateY(-50%)' },
  right:  { right: '16px',  top: '50%',  transform: 'translateY(-50%)' },
};

export class Colorbar {
  constructor(container, options = {}) {
    this._el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this._el) throw new Error('Colorbar: container element not found');
    this._opts = { ...DEFAULTS };
    this._el.classList.add('tp-colorbar');
    this.update(options);
  }

  /** Re-render with any subset of the constructor options. */
  update(options = {}) {
    Object.assign(this._opts, options);
    const o = this._opts;
    const vmin = o.vmin ?? (Array.isArray(o.levels) ? o.levels[0] : null);
    const vmax = o.vmax ?? (Array.isArray(o.levels) ? o.levels[o.levels.length - 1] : null);
    if (o.cmap == null || vmin == null || vmax == null) return;

    const vertical = o.orientation === 'vertical';
    Object.assign(this._el.style, {
      display: 'inline-flex', flexDirection: vertical ? 'row' : 'column',
      alignItems: 'center', gap: '5px', pointerEvents: 'none', zIndex: '100',
      padding: o.panel ? '8px 14px' : '0',
      background: o.panel ? o.background : 'transparent',
      borderRadius: o.panel ? '6px' : '0',
      border: o.panel ? '1px solid rgba(255,255,255,0.14)' : 'none',
      font: `${o.fontSize}px/1.4 system-ui, sans-serif`, color: o.textColor,
    });
    if (o.position) Object.assign(this._el.style, { position: 'fixed', ...PLACEMENT[o.position] });

    const n = makeNorm({ vmin, vmax, scale: o.scale, power: o.power, linthresh: o.linthresh });
    const axis = o.levels == null ? continuousAxis(n) : bandedAxis(n, o);
    const colorFn = resolveColormap(o.cmap);

    this._el.replaceChildren(this._bar(axis, colorFn, vertical), this._ticks(axis, vertical));
    if (o.label) {
      const label = document.createElement('div');
      label.className = 'tp-colorbar-label';
      label.textContent = o.label;
      Object.assign(label.style, {
        whiteSpace: 'nowrap', letterSpacing: '0.02em', textAlign: 'center',
        writingMode: vertical ? 'vertical-rl' : 'horizontal-tb',
        transform: vertical ? 'rotate(180deg)' : 'none',
      });
      this._el.appendChild(label);
    }
  }

  // The bar: position t along it shows the colour a value at t gets on the
  // map; a banded bar paints each band in its field colour.
  _bar(axis, colorFn, vertical) {
    const o = this._opts;
    const canvas = document.createElement('canvas');
    canvas.width = vertical ? o.height : o.width;
    canvas.height = vertical ? o.width : o.height;
    Object.assign(canvas.style, { borderRadius: '3px', border: '1px solid rgba(255,255,255,0.18)' });
    const ctx = canvas.getContext('2d');
    const span = o.width;
    const paint = (from, to, rgb) => {
      ctx.fillStyle = `rgb(${rgb.join(',')})`;
      if (vertical) ctx.fillRect(0, span - to, o.height, to - from);
      else ctx.fillRect(from, 0, to - from, o.height);
    };
    if (axis.bands) {
      for (const { from, to, k } of axis.bands) paint(from * span, to * span, bandColor(colorFn, k, axis.count));
    } else {
      for (let p = 0; p < span; p++) paint(p, p + 1, colorFn(p / (span - 1)));
    }
    return canvas;
  }

  _ticks(axis, vertical) {
    const o = this._opts;
    const { lo, hi } = axis;
    const values = (Array.isArray(o.ticks) ? o.ticks : this._autoTicks(o.ticks, axis))
      .filter(v => v >= lo - 1e-9 * (hi - lo) && v <= hi + 1e-9 * (hi - lo));
    const format = makeFormatter(o.format, o.scale === 'log' ? null : minGap(values));

    const box = document.createElement('div');
    box.className = 'tp-colorbar-ticks';
    Object.assign(box.style, {
      position: 'relative', fontSize: `${o.fontSize - 1}px`, fontVariantNumeric: 'tabular-nums',
      ...(vertical ? { height: `${o.width}px` } : { width: `${o.width}px` }),
    });
    // An invisible stack of every label gives the box its size, since the
    // positioned labels themselves take no room.
    const sizer = document.createElement('div');
    Object.assign(sizer.style, { display: 'grid', visibility: 'hidden' });
    box.appendChild(sizer);
    for (const v of values) {
      const text = format(v);
      const ghost = document.createElement('span');
      ghost.textContent = text;
      ghost.style.gridArea = '1 / 1';
      sizer.appendChild(ghost);

      const tick = document.createElement('span');
      tick.textContent = text;
      const at = `${(Math.max(0, Math.min(1, axis.pos(v))) * 100).toFixed(3)}%`;
      Object.assign(tick.style, vertical
        ? { position: 'absolute', left: '0', bottom: at, transform: 'translateY(50%)', whiteSpace: 'nowrap' }
        : { position: 'absolute', top: '0', left: at, transform: 'translateX(-50%)', whiteSpace: 'nowrap' });
      box.appendChild(tick);
    }
    return box;
  }

  _autoTicks(count, axis) {
    if (axis.edges) {
      // Label every band edge that fits: as many as the bar has room for.
      const o = this._opts;
      const format = makeFormatter(o.format, minGap(axis.edges));
      const chars = Math.max(...axis.edges.map(v => format(v).length));
      const room = o.orientation === 'vertical' ? o.fontSize * 1.5 : (o.fontSize - 1) * 0.62 * chars + 8;
      const stride = Math.ceil(axis.edges.length / Math.max(2, Math.floor(o.width / room)));
      return axis.edges.filter((_, i) => i % stride === 0);
    }
    if (this._opts.scale === 'log') return logTicks(axis.lo, axis.hi);
    return niceTicks(axis.lo, axis.hi, count);
  }

  dispose() {
    this._el.replaceChildren();
    this._el.classList.remove('tp-colorbar');
  }
}

/** A continuous bar: values sit where the colour scale puts them. */
function continuousAxis(n) {
  return { lo: Math.min(n.vmin, n.vmax), hi: Math.max(n.vmin, n.vmax), pos: n.norm, edges: null, bands: null };
}

/**
 * A banded bar: its edges, the field band each segment shows, and where a value
 * sits — evenly spaced edges for 'uniform', the colour scale for 'proportional'.
 */
function bandedAxis(n, { levels, spacing, scale, power, linthresh }) {
  if (spacing !== 'uniform' && spacing !== 'proportional') {
    throw new Error(`Colorbar: spacing must be 'uniform' or 'proportional', got "${spacing}"`);
  }
  const thresholds = levelThresholds(levels, n);
  const edges = bandEdges(levels, n);
  const last = edges.length - 1;
  const lo = edges[0], hi = edges[last];
  const pos = spacing === 'proportional'
    ? makeNorm({ vmin: lo, vmax: hi, scale, power, linthresh }).norm
    : v => {
      if (v <= lo) return 0;
      const i = Math.min(last - 1, bandIndex(edges, v) - 1);
      return (i + (v - edges[i]) / (edges[i + 1] - edges[i])) / last;
    };
  const bands = edges.slice(0, last).map((from, i) => ({
    from: pos(from), to: pos(edges[i + 1]),
    k: bandIndex(thresholds, (from + edges[i + 1]) / 2),
  }));
  return { lo, hi, pos, edges, bands, count: thresholds.length + 1 };
}

/** The smallest step between sorted values, which sets how many decimals labels need. */
function minGap(values) {
  const gaps = values.slice(1).map((v, k) => v - values[k]).filter(g => g > 0);
  return gaps.length ? Math.min(...gaps) : null;
}
