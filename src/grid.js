/**
 * Helpers for the regular lon/lat grids every layer consumes.
 *
 * A field is either nested (field[j][i]) or flat row-major (field[j * nlon + i]),
 * with j indexing lats and i indexing lons. JSON payloads carry missing values
 * as null, so null and undefined read as NaN.
 */

/** Row-major Float32Array copy of a nested or flat field, missing values as NaN. */
export function flattenField(field, nlat, nlon) {
  if (field instanceof Float32Array) return field;
  const out = new Float32Array(nlat * nlon);
  if (isNested(field)) {
    for (let j = 0; j < nlat; j++) {
      const row = field[j];
      for (let i = 0; i < nlon; i++) out[j * nlon + i] = row[i] ?? NaN;
    }
  } else {
    for (let k = 0; k < out.length; k++) out[k] = field[k] ?? NaN;
  }
  return out;
}

function isNested(field) {
  return Array.isArray(field[0]) || ArrayBuffer.isView(field[0]);
}

/**
 * True for a global grid whose east edge is about one column short of the west
 * edge plus 360° (a 0→360 grid wrapped to −180→180 spans e.g. −177.5…180).
 * Such grids are sampled and contoured with wrap-around across the dateline.
 */
export function isCyclic(lons) {
  const n = lons.length;
  const dlon = (lons[n - 1] - lons[0]) / (n - 1);
  return n > 3 && Math.abs(dlon) > 1e-9 && (lons[0] + 360 - lons[n - 1]) <= Math.abs(dlon) * 1.5 + 1e-6;
}

/**
 * [min, max] over the finite values of a field — nested, flat, or TypedArray.
 * A constant field widens by ±1 and an all-missing one reads [0, 1], so the
 * result is always a usable colour range.
 */
export function fieldExtent(field) {
  let lo = Infinity, hi = -Infinity;
  const scan = (v) => {
    if (v == null || Number.isNaN(v)) return;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  };
  if (isNested(field)) {
    for (const row of field) for (const v of row) scan(v);
  } else {
    for (let k = 0; k < field.length; k++) scan(field[k]);
  }
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [0, 1];
  if (lo === hi) return [lo - 1, hi + 1];
  return [lo, hi];
}

/** The colour range: explicit vmin/vmax win, missing ends come from the data. */
export function resolveRange(field, vmin, vmax) {
  if (vmin != null && vmax != null) return [vmin, vmax];
  const [lo, hi] = fieldExtent(field);
  return [vmin ?? lo, vmax ?? hi];
}

/**
 * A field prepared for point sampling. `sample(lon, lat)` interpolates
 * bilinearly, wrapping across the dateline on cyclic grids, and returns NaN
 * outside the grid or next to a missing value.
 */
export function gridSampler(lons, lats, field) {
  const nlon = lons.length, nlat = lats.length;
  const values = flattenField(field, nlat, nlon);
  const cyclic = isCyclic(lons);
  const lon0 = lons[0], lonSpan = lons[nlon - 1] - lons[0];
  const lat0 = lats[0], latSpan = lats[nlat - 1] - lats[0];
  const dlon = lonSpan / (nlon - 1);

  const sample = (lon, lat) => {
    let gi;
    if (cyclic) {
      gi = ((((lon - lon0) % 360) + 360) % 360) / dlon;
    } else {
      const f = (lon - lon0) / lonSpan;
      if (f < -1e-6 || f > 1 + 1e-6) return NaN;
      gi = Math.max(0, Math.min(nlon - 1, f * (nlon - 1)));
    }
    const fLat = (lat - lat0) / latSpan;
    if (fLat < -1e-6 || fLat > 1 + 1e-6) return NaN;
    const gj = Math.max(0, Math.min(nlat - 1, fLat * (nlat - 1)));

    let i0 = Math.floor(gi), i1 = i0 + 1;
    const fi = gi - i0;
    if (cyclic) {
      i0 %= nlon;
      i1 %= nlon;
    } else {
      i0 = Math.min(i0, nlon - 1);
      i1 = Math.min(i1, nlon - 1);
    }
    const j0 = Math.min(Math.floor(gj), nlat - 1);
    const j1 = Math.min(j0 + 1, nlat - 1);
    const fj = gj - j0;

    const v00 = values[j0 * nlon + i0], v01 = values[j0 * nlon + i1];
    const v10 = values[j1 * nlon + i0], v11 = values[j1 * nlon + i1];
    // NaN propagates through the arithmetic, so a missing corner yields NaN.
    return v00 * (1 - fi) * (1 - fj) + v01 * fi * (1 - fj) + v10 * (1 - fi) * fj + v11 * fi * fj;
  };

  return { lons, lats, nlon, nlat, values, cyclic, sample };
}
