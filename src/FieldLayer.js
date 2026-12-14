import * as THREE from 'three';
import { resolveColormap, colormapLut } from './colormaps.js';
import { computeContourGeometry } from './contourGeom.js';
import { gridSampler, resolveRange } from './grid.js';
import { makeNorm, bandColor } from './norm.js';

const TEX_W = 1024;
const TEX_H = 512;

/**
 * A scalar field on the globe, painted into an equirectangular canvas texture
 * on a sphere just above the surface — one mesh, so no z-fighting.
 *
 * lons ascending; lats ascending or descending; field nested field[j][i] or
 * flat row-major. `levels` null paints a smooth field (pcolormesh); a band
 * count or an array of edges paints filled contours (contourf).
 */
export class FieldLayer {
  constructor(lons, lats, field, options, globeRadius) {
    const { cmap = 'viridis', alpha = 0.7, levels = null, zorder = 0 } = options;
    const colorFn = resolveColormap(cmap);
    const canvas = levels == null
      ? paintSmooth(lons, lats, field, colorFn, alpha, options)
      : paintBands(lons, lats, field, colorFn, alpha, options);
    this._texture = new THREE.CanvasTexture(canvas);
    this._texture.colorSpace = THREE.SRGBColorSpace;

    const r = globeRadius * (1.003 + zorder * 0.002);
    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(r, 72, 36),
      new THREE.MeshBasicMaterial({ map: this._texture, transparent: true, depthWrite: false }),
    );
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this._texture.dispose();
  }
}

function textureCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  return canvas;
}

/**
 * Smooth (pcolormesh) texture. The texture always spans lon −180…180 and
 * lat 90…−90 whatever the data domain: texels outside the grid stay
 * transparent, and cyclic grids sample with wrap-around.
 */
function paintSmooth(lons, lats, field, colorFn, alpha, { vmin = null, vmax = null, scale, power, linthresh }) {
  const grid = gridSampler(lons, lats, field);
  const [lo, hi] = resolveRange(grid.values, vmin, vmax);
  const { norm } = makeNorm({ vmin: lo, vmax: hi, scale, power, linthresh });
  const lut = colormapLut(colorFn);
  const alphaByte = Math.round(Math.max(0, Math.min(1, alpha)) * 255);

  const canvas = textureCanvas();
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(TEX_W, TEX_H);
  const buf = img.data;
  for (let row = 0; row < TEX_H; row++) {
    const lat = 90 - ((row + 0.5) / TEX_H) * 180;
    for (let col = 0; col < TEX_W; col++) {
      const val = grid.sample(-180 + ((col + 0.5) / TEX_W) * 360, lat);
      if (Number.isNaN(val)) continue;
      const k = Math.round(Math.max(0, Math.min(1, norm(val))) * 255) * 3;
      const idx = (row * TEX_W + col) * 4;
      buf[idx]     = lut[k];
      buf[idx + 1] = lut[k + 1];
      buf[idx + 2] = lut[k + 2];
      buf[idx + 3] = alphaByte;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Banded (contourf) texture — matplotlib-style: the bands are painted from the
 * same marching-squares rings that ContourLayer draws as lines, so isolines
 * land exactly on the band boundaries.
 */
function paintBands(lons, lats, field, colorFn, alpha, options) {
  const nlon = lons.length, nlat = lats.length;
  const { rings, thresholds, nanMask, cyclic, toLonLat } = computeContourGeometry(lons, lats, field, options);
  const bands = thresholds.length + 1;
  const css = k => `rgb(${bandColor(colorFn, k, bands).join(',')})`;

  // Ring lons are not normalised: on cyclic grids they can exceed 180 by up to
  // a column, so each region is painted again shifted by ±TEX_W below.
  const latTop = Math.max(lats[0], lats[nlat - 1]);
  const latBot = Math.min(lats[0], lats[nlat - 1]);
  const pxOf = (lon, lat) => [((lon + 180) / 360) * TEX_W, ((90 - lat) / 180) * TEX_H];

  const canvas = textureCanvas();
  const ctx = canvas.getContext('2d');
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  // 1. band-0 base: the whole sphere for cyclic grids, else the data bbox.
  ctx.fillStyle = css(0);
  if (cyclic) {
    ctx.fillRect(0, 0, TEX_W, TEX_H);
  } else {
    const [x0, y0] = pxOf(lons[0], latTop);
    const [x1, y1] = pxOf(lons[nlon - 1], latBot);
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }

  // 2. ≥-threshold regions ascending; even-odd keeps interior holes.
  rings.forEach((c, k) => {
    ctx.fillStyle = css(k + 1);
    for (const dx of [-TEX_W, 0, TEX_W]) {
      ctx.save();
      ctx.translate(dx, 0);
      ctx.beginPath();
      for (const ring of c.polygons) {
        ring.forEach(([gx, gy], m) => {
          const [x, y] = pxOf(...toLonLat(gx, gy));
          if (m === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.closePath();
      }
      ctx.fill('evenodd');
      ctx.restore();
    }
  });

  // 3. NaN knockout.
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  for (let j = 0; j < nlat - 1; j++) {
    for (let i = 0; i < nlon - 1; i++) {
      if (!nanMask[j * nlon + i]) continue;
      const [x0, y0] = pxOf(lons[i],     Math.max(lats[j], lats[j + 1]));
      const [x1, y1] = pxOf(lons[i + 1], Math.min(lats[j], lats[j + 1]));
      ctx.rect(x0, y0, x1 - x0, y1 - y0);
    }
  }
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // 4. Seam continuity: the sphere's UV seam samples the first and last texel
  //    columns, and anti-aliased fills leave them partly covered. Copying the
  //    first column over the last makes the wrap sample identical texels.
  if (cyclic) ctx.drawImage(canvas, 0, 0, 1, TEX_H, TEX_W - 1, 0, 1, TEX_H);

  return canvas;
}
