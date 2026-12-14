/**
 * contourGeom.js — the single contour geometry generator shared by every
 * terraplot renderer (globe band textures and isolines, 2D map isolines).
 *
 * This is matplotlib's approach (contourpy mpl2014.h): ONE generator produces
 * both line contours and filled regions through the same edge interpolation,
 * so a contourf band boundary IS the contour line at that level.
 *
 * Fill recipe (painter's algorithm), for thresholds t_1 < … < t_n:
 *   1. paint the data bbox with the band-0 colour
 *   2. for k = 1…n, paint the region ≥ t_k (holes via even-odd fill) with the
 *      band-k colour — region [t_k, t_{k+1}) ends up band k
 *   3. knock out NaN cells (kept in nanMask)
 */
import { contours } from 'd3-contour';
import { flattenField, isCyclic, resolveRange } from './grid.js';
import { makeNorm, levelThresholds } from './norm.js';

/** Bilinear upsample — increases grid resolution before contouring. */
function upsampleField(flat, nlat, nlon, scale) {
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

/** Chaikin's corner-cutting on a ring or polyline of [x, y] points. */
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

/**
 * Compute shared contour geometry.
 *
 * Cyclic (global) grids are extended with a duplicated first column so
 * marching-squares rings cross the antimeridian seamlessly.
 *
 * Options: levels (band count or explicit edges), vmin, vmax, scale, power,
 * linthresh (see norm.js), smoothFactor (bilinear upsampling before
 * contouring, 1 = off), chaikin (corner-cutting passes on fill rings).
 *
 * Returns {
 *   norm, thresholds, cyclic,
 *   rings:    [{ value, polygons, multiPolygons }]  // smoothed — for fills
 *   rawRings: [{ value, polygons, multiPolygons }]  // raw — for isolines,
 *             which split at grid borders before smoothing (see isolineRuns)
 *   nanMask:  Uint8Array (1 = NaN) on the original grid, for knockouts
 *   nlon, nlat, wNlon, wNlat,
 *   toLonLat(gx, gy) => [lon, lat]
 * }
 */
export function computeContourGeometry(lons, lats, field, {
  levels = 12, vmin = null, vmax = null, scale = 'linear', power = 2, linthresh = 1,
  smoothFactor = 4, chaikin = 2,
} = {}) {
  const nlon = lons.length;
  const nlat = lats.length;
  const flat0 = flattenField(field, nlat, nlon);
  const [lo, hi] = resolveRange(flat0, vmin, vmax);
  const norm = makeNorm({ vmin: lo, vmax: hi, scale, power, linthresh });
  const thresholds = levelThresholds(levels, norm);
  const cyclic = isCyclic(lons);

  // NaN poisons marching squares: replace it with a sentinel strictly below
  // every threshold and remember the cells for the knockout.
  const sentinel = Math.min(lo, thresholds[0] ?? lo) - Math.abs(hi - lo) - 1;
  const nanMask = new Uint8Array(flat0.length);
  const flat = new Float32Array(flat0.length);
  for (let k = 0; k < flat0.length; k++) {
    const v = flat0[k];
    if (Number.isNaN(v)) { nanMask[k] = 1; flat[k] = sentinel; }
    else flat[k] = v;
  }

  // Cyclic extension: duplicate column 0 as column nlon (≡ lon + 360) so the
  // upsampled grid is periodic and rings bridge the dateline.
  let workFlat = flat, wNlon0 = nlon;
  if (cyclic) {
    workFlat = new Float32Array(nlat * (nlon + 1));
    for (let j = 0; j < nlat; j++) {
      workFlat.set(flat.subarray(j * nlon, (j + 1) * nlon), j * (nlon + 1));
      workFlat[j * (nlon + 1) + nlon] = flat[j * nlon];
    }
    wNlon0 = nlon + 1;
  }

  let g = workFlat, wNlon = wNlon0, wNlat = nlat;
  if (smoothFactor > 1) {
    ({ field: g, nlon: wNlon, nlat: wNlat } = upsampleField(workFlat, nlat, wNlon0, smoothFactor));
  }

  const rawRings = contours().size([wNlon, wNlat]).thresholds(thresholds)(g).map(c => ({
    value: c.value,
    multiPolygons: c.coordinates,
    polygons: c.coordinates.flat(),
  }));
  const smooth = r => (chaikin > 0 ? chaikinSmooth(r, chaikin) : r);
  const rings = rawRings.map(c => ({
    value: c.value,
    multiPolygons: c.multiPolygons.map(poly => poly.map(smooth)),
    polygons: c.polygons.map(smooth),
  }));

  // Grid space → lon/lat over the (possibly extended) span. On cyclic grids
  // the span is exactly 360° from lons[0], so ring lons near the east seam can
  // exceed 180 (renderers treat longitude as periodic).
  const lonSpan = cyclic ? 360 : (lons[nlon - 1] - lons[0]);
  const latSpan = lats[nlat - 1] - lats[0];
  const toLonLat = (gx, gy) => [
    lons[0] + (gx / (wNlon - 1)) * lonSpan,
    lats[0] + (gy / (wNlat - 1)) * latSpan,
  ];

  return { norm, thresholds, cyclic, rings, rawRings, nanMask,
           nlon, nlat, wNlon, wNlat, toLonLat };
}

/**
 * Isolines as lon/lat polylines: [{ value, runs: [[[lon, lat], …], …] }].
 *
 * Marching squares closes rings that touch the domain edge by running along
 * the border. Those closing segments are not isolines, so each raw ring is
 * split there — before any smoothing, which would pull the segments inward
 * where the border test no longer catches them.
 */
export function isolineRuns(geom) {
  const { rawRings, wNlon, wNlat, toLonLat } = geom;
  return rawRings.map(c => ({
    value: c.value,
    runs: c.polygons
      .flatMap(ring => splitRingAtBorders(ring, wNlon, wNlat))
      .map(run => run.map(([gx, gy]) => toLonLat(gx, gy))),
  }));
}

/** Split a raw closed ring into open polylines at grid-border closing segments
 *  (both endpoints hugging the same border); genuine crossings keep one
 *  endpoint inside the grid. */
function splitRingAtBorders(ring, wNlon, wNlat) {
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
