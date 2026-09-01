/**
 * contourGeom.js — the single contour geometry generator shared by every
 * terraplot renderer (3D texture fills, 2D SVG fills, line layers).
 *
 * This is matplotlib's approach (contourpy mpl2014.h): ONE generator produces
 * both line contours and filled regions through the same edge-interpolation,
 * so a contourf band boundary IS the contour line at that level — exactly.
 * Here, every caller consumes computeContourGeometry() output with identical
 * thresholds, upsampling and smoothing, so polygon fills and isolines can
 * never drift apart.
 *
 * Fill recipe (painter's algorithm), for thresholds t_1 < … < t_n:
 *   1. paint the data bbox with band-0 colour
 *   2. for k = 1…n, paint the region ≥ t_k (its GeoJSON polygon, holes via
 *      even-odd fill) with band-k colour — region [t_k, t_{k+1}) ends up band k
 *   3. knock out NaN cells (kept in nanMask)
 */
import { contours } from 'd3-contour';

export function flattenField(field, nlat, nlon) {
  const isFlat = !Array.isArray(field[0]) &&
    !(field[0] instanceof Float32Array) &&
    !(field[0] instanceof Float64Array);
  if (isFlat) return field instanceof Float32Array ? field : new Float32Array(field);
  const out = new Float32Array(nlat * nlon);
  for (let j = 0; j < nlat; j++)
    for (let i = 0; i < nlon; i++)
      out[j * nlon + i] = field[j][i];
  return out;
}

/** Bilinear upsample — increases grid resolution before contouring. */
export function upsampleField(flat, nlat, nlon, scale) {
  const nlat2 = (nlat - 1) * scale + 1;
  const nlon2 = (nlon - 1) * scale + 1;
  const out   = new Float32Array(nlat2 * nlon2);
  for (let j2 = 0; j2 < nlat2; j2++) {
    const gj = j2 / scale;
    const j0 = Math.min(Math.floor(gj), nlat - 2);
    const fj = gj - j0;
    for (let i2 = 0; i2 < nlon2; i2++) {
      const gi = i2 / scale;
      const i0 = Math.min(Math.floor(gi), nlon - 2);
      const fi = gi - i0;
      out[j2 * nlon2 + i2] =
        flat[ j0      * nlon + i0    ] * (1 - fi) * (1 - fj) +
        flat[ j0      * nlon + (i0+1)] *      fi  * (1 - fj) +
        flat[(j0 + 1) * nlon + i0    ] * (1 - fi) *      fj  +
        flat[(j0 + 1) * nlon + (i0+1)] *      fi  *      fj;
    }
  }
  return { field: out, nlat: nlat2, nlon: nlon2 };
}

/** Chaikin's corner-cutting on a ring of [x, y] grid coords. */
export function chaikinSmooth(ring, iterations) {
  let pts = ring;
  const closed = pts[0][0] === pts[pts.length - 1][0] &&
                 pts[0][1] === pts[pts.length - 1][1];
  for (let iter = 0; iter < iterations; iter++) {
    const next = [];
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      next.push([0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1]);
      next.push([0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1]);
    }
    if (closed) next.push(next[0]);
    pts = next;
  }
  return pts;
}

/** Interior band-edge thresholds. Integer N → the N−1 interior edges of N
 *  bands (mirrors FieldLayer/GeoMap quantization); arrays pass through. */
export function interiorThresholds(levels, minV, maxV) {
  if (Array.isArray(levels)) return levels;
  const range = maxV - minV || 1;
  const n = Math.max(2, levels | 0);
  return Array.from({ length: n - 1 }, (_, i) => minV + ((i + 1) / n) * range);
}

/**
 * Compute shared contour geometry.
 *
 * Cyclic (global) grids are detected and extended with a duplicated first
 * column so marching-squares rings cross the antimeridian seamlessly —
 * without it, wrapped 0→360 grids leave a gap strip at the dateline.
 *
 * Returns {
 *   minV, maxV, range, thresholds, cyclic,
 *   rings:      [{ value, polygons: [ ring, … ] }]   // SMOOTHED — for fills
 *   rawRings:   [{ value, polygons: [ ring, … ] }]   // RAW marching-squares
 *               output — for line renderers, which must split rings at grid
 *               borders BEFORE smoothing (Chaikin shifts border-hugging
 *               closing segments inward, where they escape border tests and
 *               draw as vertical seam artifacts)
 *   nanMask:    Uint8Array (1 = NaN) on the ORIGINAL grid, for knockouts
 *   nlon, nlat, wNlon, wNlat,
 *   toLonLat(gx, gy) => [lon, lat]
 * }
 */
export function computeContourGeometry(lons, lats, field, {
  levels = 12, vmin = null, vmax = null, smoothFactor = 4, chaikin = 2,
} = {}) {
  const nlon = lons.length;
  const nlat = lats.length;

  const flat0 = flattenField(field, nlat, nlon);

  let minV = vmin, maxV = vmax;
  if (minV == null || maxV == null) {
    minV = Infinity; maxV = -Infinity;
    for (let k = 0; k < flat0.length; k++) {
      const v = flat0[k];
      if (!Number.isNaN(v)) {
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      }
    }
  }
  const range = maxV - minV || 1;
  const thresholds = interiorThresholds(levels, minV, maxV);

  // Cyclic detection: the gap between the grid's east and west edges is at
  // most ~one column (0→360 grids wrapped to −180→180 span e.g. −177.5…180).
  const dlon = (lons[nlon - 1] - lons[0]) / (nlon - 1);
  const cyclic = nlon > 3 && Math.abs(dlon) > 1e-9 &&
    (lons[0] + 360 - lons[nlon - 1]) <= Math.abs(dlon) * 1.5 + 1e-6;

  // NaN poison-proofs marching squares. Replace with a sentinel strictly
  // below every threshold and remember the cells for knockout.
  const sentinel = minV - range;
  const nanMask0 = new Uint8Array(flat0.length);
  const flat = new Float32Array(flat0.length);
  for (let k = 0; k < flat0.length; k++) {
    const v = flat0[k];
    if (Number.isNaN(v)) { nanMask0[k] = 1; flat[k] = sentinel; }
    else flat[k] = v;
  }

  // Cyclic extension: duplicate column 0 as column nlon (≡ lon + 360) so the
  // upsampled grid is periodic and rings bridge the dateline.
  let workFlat = flat, wNlon0 = nlon;
  const nanMask = nanMask0;
  if (cyclic) {
    workFlat = new Float32Array(nlat * (nlon + 1));
    for (let j = 0; j < nlat; j++) {
      for (let i = 0; i < nlon; i++) workFlat[j * (nlon + 1) + i] = flat[j * nlon + i];
      workFlat[j * (nlon + 1) + nlon] = flat[j * nlon];   // wrap column
    }
    wNlon0 = nlon + 1;
  }

  let g = workFlat, wNlon = wNlon0, wNlat = nlat;
  if (smoothFactor > 1) {
    ({ field: g, nlon: wNlon, nlat: wNlat } = upsampleField(workFlat, nlat, wNlon0, smoothFactor));
  }

  const cg = contours().size([wNlon, wNlat]).thresholds(thresholds);
  const rawRings = cg(g).map(c => ({
    value: c.value,
    multiPolygons: c.coordinates,
    polygons: c.coordinates.flat(),
  }));
  const rings = rawRings.map(c => ({
    value: c.value,
    multiPolygons: chaikin > 0
      ? c.multiPolygons.map(poly => poly.map(r => chaikinSmooth(r, chaikin)))
      : c.multiPolygons,
    polygons: chaikin > 0 ? c.polygons.map(r => chaikinSmooth(r, chaikin)) : c.polygons,
  }));

  // Grid-space → lon/lat over the (possibly extended) span. For cyclic grids
  // the span is exactly 360° starting at lons[0]; ring lons near the east
  // seam can exceed 180 (renderers treat longitude as periodic).
  const lonSpan = cyclic ? 360 : (lons[nlon - 1] - lons[0]);
  const latRange = lats[nlat - 1] - lats[0];
  const toLonLat = (gx, gy) => [
    lons[0] + (gx / (wNlon - 1)) * lonSpan,
    lats[0] + (gy / (wNlat - 1)) * latRange,
  ];

  return { minV, maxV, range, thresholds, cyclic, rings, rawRings, nanMask,
           nlon, nlat, wNlon, wNlat, toLonLat };
}

/** Split a RAW (unsmoothed) closed ring into open polylines at grid-border
 *  artifact segments: marching squares closes rings that touch the domain
 *  edge by running along the border; both step endpoints hug the same
 *  border. Genuine crossing end-segments keep one endpoint interior. */
export function splitRingAtBorders(ring, wNlon, wNlat, cyclic) {
  const EPS = 0.01;
  const hugs = (v, hi) => v < EPS || v > hi - EPS;
  const runs = [];
  let cur = [ring[0]];
  for (let m = 0; m < ring.length - 1; m++) {
    const [gx0, gy0] = ring[m];
    const [gx1, gy1] = ring[m + 1];
    const closesEW = hugs(gx0, wNlon) && hugs(gx1, wNlon) && Math.abs(gx0 - gx1) < EPS;
    const closesNS = hugs(gy0, wNlat) && hugs(gy1, wNlat) && Math.abs(gy0 - gy1) < EPS;
    if (closesEW || closesNS) {
      if (cur.length > 1) runs.push(cur);
      cur = [ring[m + 1]];
      continue;
    }
    cur.push(ring[m + 1]);
  }
  if (cur.length > 1) runs.push(cur);
  return runs;
}
