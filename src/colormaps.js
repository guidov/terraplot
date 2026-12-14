import { CmoceanColormaps } from './cmocean.js';
import {
  interpolateViridis,
  interpolatePlasma,
  interpolateInferno,
  interpolateMagma,
  interpolateRdYlBu,
  interpolateRdBu,
  interpolateBrBG,
  interpolateSpectral,
  interpolateBuPu,
  interpolateYlGnBu,
  interpolatePuBuGn,
  interpolateOrRd,
  interpolateBlues,
  interpolateGreens,
  interpolateGreys,
  interpolateYlOrRd,
  interpolateTurbo,
} from 'd3-scale-chromatic';

function parseRgb(str) {
  const m = str.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (m) return [+m[1], +m[2], +m[3]];
  const hex = str.replace('#', '');
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

// Wrap a d3 interpolator into (t: 0-1) => [r, g, b]
function wrap(fn) {
  return t => parseRgb(fn(Math.max(0, Math.min(1, t))));
}

function wrapR(fn) {
  return t => parseRgb(fn(1 - Math.max(0, Math.min(1, t))));
}

export const Colormaps = {
  // Perceptually uniform sequential / rainbow
  viridis:   wrap(interpolateViridis),
  plasma:    wrap(interpolatePlasma),
  inferno:   wrap(interpolateInferno),
  magma:     wrap(interpolateMagma),
  turbo:     wrap(interpolateTurbo),
  turbo_r:   wrapR(interpolateTurbo),

  // Diverging — most useful for anomalies
  RdYlBu:    wrap(interpolateRdYlBu),
  RdYlBu_r:  wrapR(interpolateRdYlBu),  // warm=red, cold=blue (standard temp anomaly)
  RdBu:      wrap(interpolateRdBu),
  RdBu_r:    wrapR(interpolateRdBu),
  BrBG:      wrap(interpolateBrBG),   // brown-wet / green-dry — precip anomaly standard
  BrBG_r:    wrapR(interpolateBrBG),
  Spectral:  wrap(interpolateSpectral),
  Spectral_r: wrapR(interpolateSpectral),

  // Sequential multi-hue
  BuPu:     wrap(interpolateBuPu),
  YlGnBu:   wrap(interpolateYlGnBu),   // good for precip
  PuBuGn:   wrap(interpolatePuBuGn),   // good for SST
  OrRd:     wrap(interpolateOrRd),
  YlOrRd:   wrap(interpolateYlOrRd),
  Blues:    wrap(interpolateBlues),
  Greens:   wrap(interpolateGreens),
  Greys:    wrap(interpolateGreys),    // cloud cover, wind speed
};

// Grouped names for UI <select>s — the canonical list resolveColormap accepts.
export const ColormapGroups = [
  {
    label: 'Diverging (anomalies)',
    names: ['RdBu_r', 'RdBu', 'RdYlBu_r', 'RdYlBu', 'BrBG', 'BrBG_r', 'Spectral_r', 'Spectral',
            'balance', 'balance_r', 'diff', 'diff_r', 'delta', 'delta_r'],
  },
  {
    label: 'Perceptually uniform',
    names: ['viridis', 'plasma', 'inferno', 'magma', 'turbo', 'turbo_r',
            'thermal', 'haline', 'solar', 'ice', 'ice_r', 'deep', 'dense'],
  },
  {
    label: 'Sequential (intensity)',
    names: ['YlGnBu', 'PuBuGn', 'BuPu', 'OrRd', 'YlOrRd', 'Blues', 'Greens',
            'Greys', 'gray', 'gray_r', 'rain', 'rain_r', 'speed', 'speed_r',
            'algae', 'algae_r', 'matter', 'matter_r', 'amp', 'amp_r',
            'tarn', 'tarn_r', 'curl', 'curl_r', 'oxy', 'oxy_r'],
  },
  {
    label: 'Cyclic',
    names: ['phase', 'phase_r'],
  },
];

/**
 * An n-entry RGB lookup table for a colormap, so per-pixel loops index a
 * Uint8Array instead of calling (and colour-parsing) the colormap.
 */
export function colormapLut(colorFn, n = 256) {
  const lut = new Uint8Array(n * 3);
  for (let k = 0; k < n; k++) lut.set(colorFn(k / (n - 1)), k * 3);
  return lut;
}

// Allow string lookup: Colormaps['viridis'] or Colormaps.viridis
export function resolveColormap(cmap) {
  if (typeof cmap === 'function') return cmap;
  if (typeof cmap === 'string') {
    if (Colormaps[cmap]) return Colormaps[cmap];
    if (CmoceanColormaps[cmap]) return CmoceanColormaps[cmap];
    const all = [...Object.keys(Colormaps), ...Object.keys(CmoceanColormaps)].join(', ');
    throw new Error(`terraplot: unknown colormap "${cmap}". Available: ${all}`);
  }
  throw new Error(`terraplot: cmap must be a string or function`);
}
