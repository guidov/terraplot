/**
 * Colour normalisation shared by every field layer and the Colorbar, so a bar
 * drawn with the same options always matches the map — matplotlib's Normalize,
 * LogNorm, SymLogNorm and PowerNorm.
 *
 *   scale: 'linear' | 'log' | 'symlog' | 'power' | 'sqrt'
 *   power:     exponent for scale 'power'
 *   linthresh: half-width of the linear region around zero for scale 'symlog'
 */

const SCALES = new Set(['linear', 'log', 'symlog', 'power', 'sqrt']);

/** { norm(v) → t in [0,1] (unclamped), inv(t) → v } over [vmin, vmax]. */
export function makeNorm({ vmin, vmax, scale = 'linear', power = 2, linthresh = 1 }) {
  if (!SCALES.has(scale)) {
    throw new Error(`terraplot: unknown scale "${scale}" (expected ${[...SCALES].join(', ')})`);
  }
  if (scale === 'log' && !(vmin > 0 && vmax > 0)) {
    throw new Error(`terraplot: log scale needs vmin > 0 and vmax > 0, got ${vmin}…${vmax}`);
  }
  if (scale === 'sqrt' && vmin < 0) {
    throw new Error(`terraplot: sqrt scale needs vmin >= 0, got ${vmin}`);
  }
  const transforms = {
    linear: [v => v, v => v],
    log:    [Math.log10, v => 10 ** v],
    sqrt:   [Math.sqrt, v => v * v],
    power:  [v => Math.sign(v) * Math.abs(v) ** power, v => Math.sign(v) * Math.abs(v) ** (1 / power)],
    symlog: [
      v => Math.sign(v) * Math.log10(1 + Math.abs(v) / linthresh),
      v => Math.sign(v) * linthresh * (10 ** Math.abs(v) - 1),
    ],
  };
  const [fwd, back] = transforms[scale];
  const a = fwd(vmin), span = fwd(vmax) - a || 1;
  return {
    scale,
    vmin,
    vmax,
    norm: v => (fwd(v) - a) / span,
    inv: t => back(a + t * span),
  };
}

/**
 * Band thresholds for a filled contour or isolines. An integer N on a linear
 * scale gives round values, at most N bands across the range, like
 * matplotlib's MaxNLocator; on other scales the N bands are even in normalised
 * space (log-spaced edges on a log scale). An array passes through unchanged.
 */
export function levelThresholds(levels, n) {
  if (Array.isArray(levels)) return levels;
  const bands = Math.max(2, levels | 0);
  if (n.scale === 'linear') {
    const lo = Math.min(n.vmin, n.vmax), hi = Math.max(n.vmin, n.vmax);
    return multiplesWithin(lo, hi, roundStep((hi - lo) / bands)).filter(v => v > lo && v < hi);
  }
  return Array.from({ length: bands - 1 }, (_, i) => n.inv((i + 1) / bands));
}

/**
 * Every edge a banded colorbar shows, ends included. Round thresholds widen
 * the ends to the next step (−10…40 rather than −7.9…38), so every band on
 * the bar is a whole one.
 */
export function bandEdges(levels, n) {
  const t = levelThresholds(levels, n);
  const lo = Math.min(n.vmin, n.vmax), hi = Math.max(n.vmin, n.vmax);
  if (!Array.isArray(levels) && n.scale === 'linear') {
    const step = roundStep((hi - lo) / Math.max(2, levels | 0));
    return multiplesWithin(Math.floor(lo / step + 1e-9) * step, Math.ceil(hi / step - 1e-9) * step, step);
  }
  return [...new Set([lo, ...t.filter(v => v > lo && v < hi), hi])];
}

/** The smallest of 1, 2, 2.5 and 5 × 10^k (or 10^(k+1)) at least `raw`. */
function roundStep(raw) {
  const mag = 10 ** Math.floor(Math.log10(raw));
  return mag * [1, 2, 2.5, 5, 10].find(m => m * mag >= raw * (1 - 1e-9));
}

function multiplesWithin(lo, hi, step) {
  const out = [];
  for (let k = Math.ceil(lo / step - 1e-9); k <= Math.floor(hi / step + 1e-9); k++) {
    out.push(Number((k * step).toPrecision(12)));
  }
  return out;
}

/**
 * The colour of band k of `bands`, spreading the bands across the whole
 * colormap like matplotlib's contourf: the lowest band takes the bottom
 * colour and the highest the top one.
 */
export function bandColor(colorFn, k, bands) {
  return colorFn(bands > 1 ? k / (bands - 1) : 0.5);
}

/** Index of the band holding v: the number of thresholds at or below it. */
export function bandIndex(thresholds, v) {
  let lo = 0, hi = thresholds.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (thresholds[mid] <= v) lo = mid + 1; else hi = mid;
  }
  return lo;
}
