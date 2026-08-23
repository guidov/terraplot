import * as THREE from 'three';
import { resolveColormap } from './colormaps.js';
import { computeContourGeometry } from './contourGeom.js';

const TEX_W = 1024;
const TEX_H = 512;

/**
 * Renders a scalar field on the globe as a canvas texture sphere.
 * Zero z-fighting — single mesh, no polygon overlap.
 *
 * Field input: 2D array field[j][i] or flat TypedArray with row-major layout.
 *   j = latitude index (lats[0] = first lat value)
 *   i = longitude index (lons[0] = first lon value)
 *
 * lons: 1D array, ascending, e.g. [-180, ..., 180]
 * lats: 1D array, ascending or descending, e.g. [90, ..., -90]
 */
export class FieldLayer {
  constructor(lons, lats, field, options, globeRadius) {
    const {
      cmap = 'viridis',
      alpha = 0.7,
      levels = null,   // null = smooth (pcolormesh), integer = banded (contourf)
      vmin = null,
      vmax = null,
      zorder = 0,
    } = options;

    const colorFn = resolveColormap(cmap);
    const texture = (levels != null && levels > 1)
      ? buildBandedTexture(lons, lats, field, { colorFn, alpha, levels, vmin, vmax })
      : buildTexture(lons, lats, field, { colorFn, alpha, levels: null, vmin, vmax });

    const r = globeRadius * (1.003 + zorder * 0.002);
    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(r, 72, 36),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    );
    this._texture = texture;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this._texture.dispose();
  }
}

function buildTexture(lons, lats, field, { colorFn, alpha, levels, vmin, vmax }) {
  const nlon = lons.length;
  const nlat = lats.length;

  // Flat or nested field access
  const isFlat = !Array.isArray(field[0]) && !(field[0] instanceof Float32Array || field[0] instanceof Float64Array);
  const get = isFlat
    ? (j, i) => field[j * nlon + i]
    : (j, i) => field[j][i];

  // Auto min/max (skip NaN)
  let minV = vmin, maxV = vmax;
  if (minV == null || maxV == null) {
    minV = Infinity; maxV = -Infinity;
    for (let j = 0; j < nlat; j++) {
      for (let i = 0; i < nlon; i++) {
        const v = get(j, i);
        if (!isNaN(v) && v < minV) minV = v;
        if (!isNaN(v) && v > maxV) maxV = v;
      }
    }
  }
  const range = maxV - minV || 1;

  // Cyclic detection (global grids) — see contourGeom.js. Wrapped 0→360
  // grids span e.g. −177.5…180; sampling wraps modulo nlon instead of
  // leaving (or stretching across) a dateline gap.
  const dlon = (lons[nlon - 1] - lons[0]) / (nlon - 1);
  const cyclic = nlon > 3 && Math.abs(dlon) > 1e-9 &&
    (lons[0] + 360 - lons[nlon - 1]) <= Math.abs(dlon) * 1.5 + 1e-6;
  const lonMin = lons[0], lonMax = lons[nlon - 1];
  const latMin = Math.min(lats[0], lats[nlat - 1]);
  const latMax = Math.max(lats[0], lats[nlat - 1]);

  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(TEX_W, TEX_H);
  const buf = img.data;
  const alphaInt = Math.round(Math.max(0, Math.min(1, alpha)) * 255);

  for (let row = 0; row < TEX_H; row++) {
    for (let col = 0; col < TEX_W; col++) {
      // Absolute sphere → texture mapping: texture spans lon −180…180,
      // lat 90…−90, regardless of the data domain. Data outside the domain
      // stays transparent; cyclic grids sample with wrap-around. (Mapping
      // the DOMAIN across the whole texture stretched sub-global grids.)
      const targetLon = -180 + ((col + 0.5) / TEX_W) * 360;
      const targetLat =  90 - ((row + 0.5) / TEX_H) * 180;

      // Bilinear interpolation indices
      const gi = (targetLon - lonMin) / dlon;
      const gj = (targetLat - lats[0]) / ((lats[nlat - 1] - lats[0]) / (nlat - 1));

      if (gj < -1e-6 || gj > nlat - 1 + 1e-6 ||
          (!cyclic && (gi < -1e-6 || gi > nlon - 1 + 1e-6))) {
        continue;   // outside the data domain
      }

      let giw = gi;
      if (cyclic) {
        // wrap into [0, nlon): the duplicated seam interpolates cleanly
        giw = ((gi % nlon) + nlon) % nlon;
      }

      const i0 = Math.max(0, Math.floor(giw)), i1 = Math.min(i0 + 1, nlon - 1);
      const j0 = Math.max(0, Math.floor(gj)), j1 = Math.min(j0 + 1, nlat - 1);
      const fi = giw - i0, fj = gj - j0;

      const v00 = get(j0, i0), v01 = get(j0, i1);
      const v10 = get(j1, i0), v11 = get(j1, i1);

      const idx = (row * TEX_W + col) * 4;
      if (isNaN(v00) || isNaN(v01) || isNaN(v10) || isNaN(v11)) {
        buf[idx + 3] = 0;
        continue;
      }

      const val = (
        v00 * (1 - fi) * (1 - fj) +
        v01 *      fi  * (1 - fj) +
        v10 * (1 - fi) *      fj  +
        v11 *      fi  *      fj
      );

      let t = (val - minV) / range;
      const [r, g, b] = colorFn(Math.max(0, Math.min(1, t)));
      buf[idx]     = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = alphaInt;
    }
  }

  ctx.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Banded (contourf) texture — matplotlib-style: the band regions are painted
 * from the SAME marching-squares rings that ContourLayer draws as lines, so
 * isolines land exactly on the band boundaries. Painter's algorithm: band-0
 * base, then each ≥-threshold region ascending; NaN cells are knocked out.
 */
function buildBandedTexture(lons, lats, field, { colorFn, alpha, levels, vmin, vmax }) {
  const nlon = lons.length, nlat = lats.length;
  const geom = computeContourGeometry(lons, lats, field, { levels, vmin, vmax });
  const { rings, thresholds, nanMask, cyclic, toLonLat } = geom;
  const bands = thresholds.length + 1;

  // Absolute sphere → texture mapping (texture spans lon −180…180,
  // lat 90…−90). lon is NOT normalized: on cyclic grids ring lons can
  // exceed 180 by up to one column; those regions are painted shifted by
  // ±TEX_W below so both sides of the dateline fill correctly.
  const latTop = Math.max(lats[0], lats[nlat - 1]);
  const latBot = Math.min(lats[0], lats[nlat - 1]);
  const pxOf = (lon, lat) => [
    ((lon + 180) / 360) * TEX_W,
    ((90 - lat) / 180) * TEX_H,
  ];

  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d');

  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  // 1. band-0 base: full sphere for cyclic grids, else the data bbox
  //    (everything outside stays transparent)
  ctx.fillStyle = cssColor(colorFn(0));
  if (cyclic) {
    ctx.fillRect(0, 0, TEX_W, TEX_H);
  } else {
    const [x0, y0] = pxOf(lons[0], latTop);
    const [x1, y1] = pxOf(lons[nlon - 1], latBot);
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }

  // 2. ≥-threshold regions ascending (even-odd keeps interior holes).
  //    Each region is filled three times translated by ±TEX_W so cyclic
  //    rings that straddle the texture seam paint both halves.
  const buildPath = (ringSet) => {
    ctx.beginPath();
    for (const ring of ringSet) {
      for (let m = 0; m < ring.length; m++) {
        const [lon, lat] = toLonLat(ring[m][0], ring[m][1]);
        const [x, y] = pxOf(lon, lat);
        if (m === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
  };
  rings.forEach((c, k) => {
    ctx.fillStyle = cssColor(colorFn((k + 1) / bands));
    for (const dx of [-TEX_W, 0, TEX_W]) {
      ctx.save();
      ctx.translate(dx, 0);
      buildPath(c.polygons);
      ctx.fill('evenodd');
      ctx.restore();
    }
  });

  // 3. NaN knockout (transparent, like the smooth path)
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  for (let j = 0; j < nlat - 1; j++) {
    for (let i = 0; i < nlon - 1; i++) {
      if (!nanMask[j * nlon + i]) continue;
      const [x0, y0] = pxOf(lons[i],   Math.max(lats[j], lats[j + 1]));
      const [x1, y1] = pxOf(lons[i+1], Math.min(lats[j], lats[j + 1]));
      ctx.rect(x0, y0, x1 - x0, y1 - y0);
    }
  }
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // 4. Seam continuity: the sphere's UV seam samples the first and last
  //    texel columns; polygon fills land there with partial coverage
  //    (anti-aliased), blending a band-0 hairline at the dateline. Copying
  //    the first column over the last makes the wrap sample identical
  //    texels — the seam disappears.
  if (cyclic) {
    ctx.drawImage(canvas, 0, 0, 1, TEX_H, TEX_W - 1, 0, 1, TEX_H);
  }

  return new THREE.CanvasTexture(canvas);
}

function cssColor([r, g, b]) {
  return `rgb(${r},${g},${b})`;
}
