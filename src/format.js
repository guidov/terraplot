/**
 * Number and coordinate formatting shared by the Colorbar, tooltips and
 * gridline labels.
 */

/**
 * A value formatter from a spec:
 *   function   — used as is
 *   '.Nf'      — N fixed decimals ('.0f' → "1013")
 *   '.Ng'      — N significant digits, trailing zeros dropped
 *   'd'        — rounded integer
 *   '.N%'      — percentage with N decimals (0.25 → "25%")
 *   null       — `formatTick` (shortest decimals that tell the ticks apart)
 */
export function makeFormatter(spec, step = null) {
  if (typeof spec === 'function') return spec;
  if (spec == null) return v => formatTick(v, step);
  const m = /^(?:\.(\d+))?([fg%d])$/.exec(spec);
  if (!m) throw new Error(`terraplot: unsupported format "${spec}" (use '.Nf', '.Ng', 'd' or '.N%')`);
  const digits = m[1] == null ? null : Number(m[1]);
  switch (m[2]) {
    case 'f': return v => tidy(v.toFixed(digits ?? 6));
    case 'g': return v => tidy(String(Number(v.toPrecision(Math.max(1, digits ?? 6)))));
    case 'd': return v => tidy(Math.round(v).toFixed(0));
    default:  return v => `${tidy((v * 100).toFixed(digits ?? 0))}%`;
  }
}

/**
 * Format v with as many decimals as the tick spacing `step` carries (ticks are
 * multiples of it), or up to two significant decimals without a step.
 */
export function formatTick(v, step = null) {
  if (step == null) return tidy(String(Number(v.toFixed(2))));
  return tidy(v.toFixed(decimalsOf(step)));
}

function decimalsOf(x) {
  const [mantissa, exponent = '0'] = Number(Math.abs(x).toPrecision(6)).toExponential().split('e');
  const fraction = mantissa.split('.')[1]?.length ?? 0;
  return Math.max(0, Math.min(6, fraction - Number(exponent)));
}

// "-0" → "0" and a minus sign that reads as one.
function tidy(text) {
  return (/^-0(\.0*)?$/.test(text) ? text.slice(1) : text).replace(/^-/, '−');
}

/**
 * "Nice" round tick values covering [lo, hi], about `count` of them: steps of
 * 1, 2 or 5 times a power of ten, picked as d3.ticks does.
 */
export function niceTicks(lo, hi, count = 5) {
  if (!(hi > lo)) return [lo];
  const raw = (hi - lo) / Math.max(1, count - 1);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const error = raw / mag;
  const step = mag * (error >= Math.sqrt(50) ? 10 : error >= Math.sqrt(10) ? 5 : error >= Math.SQRT2 ? 2 : 1);
  const first = Math.ceil(lo / step - 1e-9);
  const last = Math.floor(hi / step + 1e-9);
  const out = [];
  for (let k = first; k <= last; k++) out.push(Number((k * step).toPrecision(12)));
  return out;
}

/** Powers of ten inside [lo, hi] (lo > 0), padded with 2× and 5× when sparse. */
export function logTicks(lo, hi) {
  const decades = [];
  for (let e = Math.ceil(Math.log10(lo) - 1e-9); e <= Math.floor(Math.log10(hi) + 1e-9); e++) {
    decades.push(10 ** e);
  }
  if (decades.length >= 3) return decades;
  const out = [];
  for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) {
    for (const f of [1, 2, 5]) {
      const v = Number((f * 10 ** e).toPrecision(12));
      if (v >= lo * (1 - 1e-9) && v <= hi * (1 + 1e-9)) out.push(v);
    }
  }
  return out;
}

/** "60°N", "30°S", "0°"; with dms, degrees–minutes–seconds. */
export function formatLat(lat, dms = false) {
  if (Math.abs(lat) < 1e-9) return deg(0, dms);
  return `${deg(Math.abs(lat), dms)}${lat > 0 ? 'N' : 'S'}`;
}

/** "120°E", "75°W", "0°", "180°"; longitudes wrap into −180…180. */
export function formatLon(lon, dms = false) {
  const x = ((lon + 180) % 360 + 360) % 360 - 180;
  if (Math.abs(x) < 1e-9 || Math.abs(Math.abs(x) - 180) < 1e-9) return deg(Math.abs(x), dms);
  return `${deg(Math.abs(x), dms)}${x > 0 ? 'E' : 'W'}`;
}

function deg(v, dms) {
  if (!dms) return `${Math.round(v * 100) / 100}°`;
  const d = Math.floor(v);
  const minutes = (v - d) * 60;
  const m = Math.floor(minutes);
  const s = Math.round((minutes - m) * 60);
  if (s === 0 && m === 0) return `${d}°`;
  if (s === 0) return `${d}°${m}′`;
  return `${d}°${m}′${s}″`;
}

/** Escape text for interpolation into HTML. */
export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}
