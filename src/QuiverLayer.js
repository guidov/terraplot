/**
 * QuiverLayer — vector field arrows (u, v) on a GeoMap.
 *
 * Mirrors matplotlib/cartopy ax.quiver(lon, lat, u, v).
 * Arrows are projected through the GeoMap projection and drawn as SVG.
 *
 * Usage (within GeoMap.quiver):
 *   const q = new QuiverLayer(lons, lats, u, v, { density, scale, color });
 *   q.render(svgRoot, projection);
 *
 * Field input: u, v are 2D arrays [j][i] or flat row-major TypedArrays.
 *   j = lat index, i = lon index.
 *
 * Notes:
 *   - density: subsample factor — 1 draws every grid point, 2 draws every other, etc.
 *     Auto-tuned in GeoMap.quiver based on canvas width.
 *   - scale:   pixels per (u-magnitude unit at vmax) — clamps very long arrows.
 *   - color:   single color string (e.g. 'rgba(255,255,255,0.8)') OR
 *              cmap name → arrows colored by magnitude.
 */

import { resolveColormap } from './colormaps.js';

const DEFAULTS = {
  density:    null,    // null = auto from canvas width
  scale:      18,      // px max-arrow length
  color:      'rgba(255,255,255,0.85)',
  cmap:       null,    // if set, color by magnitude
  linewidth:  1.0,
  headSize:   3.0,     // px
  vmin:       null,
  vmax:       null,
};

export class QuiverLayer {
  constructor(lons, lats, u, v, options = {}) {
    this._lons = lons;
    this._lats = lats;
    this._opts = { ...DEFAULTS, ...options };
    const nlon = lons.length, nlat = lats.length;
    this._nlon = nlon; this._nlat = nlat;
    this._u = _flatten(u, nlat, nlon);
    this._v = _flatten(v, nlat, nlon);

    // magnitude range
    let mn = Infinity, mx = -Infinity;
    for (let k = 0; k < this._u.length; k++) {
      const m = Math.hypot(this._u[k], this._v[k]);
      if (isFinite(m)) { if (m < mn) mn = m; if (m > mx) mx = m; }
    }
    this._minM = options.vmin ?? mn;
    this._maxM = options.vmax ?? mx;
  }

  /**
   * Render arrows as SVG path elements into an existing <g> group.
   * @param {SVGGElement} group        SVG group element to render into
   * @param {Function}    projectFn    [lon, lat] → [x, y] in pixels
   * @param {number}      canvasWidth  used for density auto-tuning
   */
  render(group, projectFn, canvasWidth) {
    const o = this._opts;
    const nlon = this._nlon, nlat = this._nlat;
    const NS = 'http://www.w3.org/2000/svg';

    // Auto density: aim for ~30 arrows across canvas width
    const density = o.density ?? Math.max(1, Math.round(nlon / 30));
    const colorFn = o.cmap ? resolveColormap(o.cmap) : null;
    const range   = (this._maxM - this._minM) || 1;

    while (group.firstChild) group.removeChild(group.firstChild);

    for (let j = 0; j < nlat; j += density) {
      for (let i = 0; i < nlon; i += density) {
        const k  = j * nlon + i;
        const u  = this._u[k];
        const v  = this._v[k];
        if (!isFinite(u) || !isFinite(v)) continue;

        const mag = Math.hypot(u, v);
        if (mag === 0) continue;

        const p0 = projectFn([this._lons[i], this._lats[j]]);
        if (!p0) continue;

        // Project a small offset point in geographic-east/north
        // to recover the local pixel-space (du, dv) heading.
        const dLon = 0.5;  // tiny test offset; works for any projection
        const p1 = projectFn([this._lons[i] + dLon, this._lats[j]]);
        const p2 = projectFn([this._lons[i],        this._lats[j] + dLon]);
        if (!p1 || !p2) continue;

        // Local basis vectors (px per geographic-degree in this neighbourhood)
        const ex = (p1[0] - p0[0]) / dLon, ey = (p1[1] - p0[1]) / dLon;  // east
        const nx = (p2[0] - p0[0]) / dLon, ny = (p2[1] - p0[1]) / dLon;  // north

        // Pixel-space arrow vector (u east-component, v north-component)
        // Normalize magnitude to [0,1] for length scaling.
        const lenScale = (Math.min(mag, this._maxM) / this._maxM) * o.scale;
        const ux = u / mag, uy = v / mag;
        const dx = (ex * ux + nx * uy) * lenScale / Math.hypot(ex, ey);
        const dy = (ey * ux + ny * uy) * lenScale / Math.hypot(ex, ey);

        const stroke = colorFn
          ? `rgb(${colorFn(Math.max(0, Math.min(1, (mag - this._minM) / range))).join(',')})`
          : o.color;

        // Centre the arrow on the grid point so visual mass stays anchored.
        const x0 = p0[0] - dx / 2, y0 = p0[1] - dy / 2;
        const x1 = p0[0] + dx / 2, y1 = p0[1] + dy / 2;

        // Arrow shaft
        const line = document.createElementNS(NS, 'line');
        line.setAttribute('x1', x0); line.setAttribute('y1', y0);
        line.setAttribute('x2', x1); line.setAttribute('y2', y1);
        line.setAttribute('stroke', stroke);
        line.setAttribute('stroke-width', o.linewidth);
        line.setAttribute('stroke-linecap', 'round');
        group.appendChild(line);

        // Arrowhead (small filled triangle at tip)
        const ang  = Math.atan2(dy, dx);
        const hs   = o.headSize;
        const hx1  = x1 - hs * Math.cos(ang - Math.PI / 7);
        const hy1  = y1 - hs * Math.sin(ang - Math.PI / 7);
        const hx2  = x1 - hs * Math.cos(ang + Math.PI / 7);
        const hy2  = y1 - hs * Math.sin(ang + Math.PI / 7);
        const head = document.createElementNS(NS, 'polygon');
        head.setAttribute('points', `${x1},${y1} ${hx1},${hy1} ${hx2},${hy2}`);
        head.setAttribute('fill', stroke);
        group.appendChild(head);
      }
    }
  }
}

function _flatten(field, nlat, nlon) {
  if (field instanceof Float32Array || field instanceof Float64Array) return field;
  const isFlat = !Array.isArray(field[0]);
  if (isFlat) return field;
  const out = new Float32Array(nlat * nlon);
  for (let j = 0; j < nlat; j++)
    for (let i = 0; i < nlon; i++)
      out[j * nlon + i] = field[j][i];
  return out;
}

// ── Wind barbs ─────────────────────────────────────────────────────────────

const BARB_DEFAULTS = {
  density:    null,     // null = auto from grid size
  length:     8,        // px staff length
  color:      'rgba(226,232,240,0.95)',
  cmap:       null,     // colour by magnitude instead of a flat colour
  linewidth:  1.0,
  pennant:    50,       // speed per pennant (triangle)
  full:       10,       // speed per full barb
  half:       5,        // speed per half barb
  flip:       false,    // draw barbs on the opposite side (S. hemisphere convention)
  vmin:       null,
  vmax:       null,
};

/**
 * BarbLayer — meteorological wind barbs, mirroring matplotlib/cartopy ax.barbs().
 *
 * Convention: the staff extends from the station point toward the direction the
 * wind is coming FROM, with barbs at the far (upwind) end — a pennant per 50,
 * a full barb per 10, a half barb per 5, in whatever units u/v carry (knots by
 * convention). Calm (speed below half a half-barb) draws an open circle.
 */
export class BarbLayer {
  constructor(lons, lats, u, v, options = {}) {
    this._lons = lons;
    this._lats = lats;
    this._opts = { ...BARB_DEFAULTS, ...options };
    const nlon = lons.length, nlat = lats.length;
    this._nlon = nlon; this._nlat = nlat;
    this._u = _flatten(u, nlat, nlon);
    this._v = _flatten(v, nlat, nlon);

    let mn = Infinity, mx = -Infinity;
    for (let k = 0; k < this._u.length; k++) {
      const m = Math.hypot(this._u[k], this._v[k]);
      if (isFinite(m)) { if (m < mn) mn = m; if (m > mx) mx = m; }
    }
    this._minM = options.vmin ?? mn;
    this._maxM = options.vmax ?? mx;
  }

  render(group, projectFn, canvasWidth) {
    const o = this._opts;
    const nlon = this._nlon, nlat = this._nlat;
    const NS = 'http://www.w3.org/2000/svg';
    const density = o.density ?? Math.max(1, Math.round(nlon / 24));
    const colorFn = o.cmap ? resolveColormap(o.cmap) : null;
    const range   = (this._maxM - this._minM) || 1;
    const L       = o.length;

    while (group.firstChild) group.removeChild(group.firstChild);

    for (let j = 0; j < nlat; j += density) {
      for (let i = 0; i < nlon; i += density) {
        const k = j * nlon + i;
        const u = this._u[k], v = this._v[k];
        if (!isFinite(u) || !isFinite(v)) continue;

        const p0 = projectFn([this._lons[i], this._lats[j]]);
        if (!p0 || !isFinite(p0[0]) || !isFinite(p0[1])) continue;

        // Local pixel-space east/north basis, same trick as QuiverLayer —
        // keeps the barb oriented correctly under any projection.
        const dLon = 0.5;
        const p1 = projectFn([this._lons[i] + dLon, this._lats[j]]);
        const p2 = projectFn([this._lons[i],        this._lats[j] + dLon]);
        if (!p1 || !p2) continue;
        const ex = (p1[0] - p0[0]) / dLon, ey = (p1[1] - p0[1]) / dLon;
        const nx = (p2[0] - p0[0]) / dLon, ny = (p2[1] - p0[1]) / dLon;
        const eNorm = Math.hypot(ex, ey) || 1;

        const speed = Math.hypot(u, v);
        const stroke = colorFn
          ? `rgb(${colorFn(Math.max(0, Math.min(1, (speed - this._minM) / range))).join(',')})`
          : o.color;

        if (speed < o.half / 2) {                       // calm → open circle
          const c = document.createElementNS(NS, 'circle');
          c.setAttribute('cx', p0[0]); c.setAttribute('cy', p0[1]);
          c.setAttribute('r', 2.5);
          c.setAttribute('fill', 'none');
          c.setAttribute('stroke', stroke);
          c.setAttribute('stroke-width', o.linewidth);
          group.appendChild(c);
          continue;
        }

        // Staff points upwind: negate the wind vector.
        const ux = -u / speed, uy = -v / speed;
        const sx = (ex * ux + nx * uy) / eNorm;
        const sy = (ey * ux + ny * uy) / eNorm;
        const sLen = Math.hypot(sx, sy) || 1;
        const dirX = sx / sLen, dirY = sy / sLen;         // unit staff direction
        const side = o.flip ? -1 : 1;
        const perpX = -dirY * side, perpY = dirX * side;  // barb side

        const tipX = p0[0] + dirX * L, tipY = p0[1] + dirY * L;

        const d = [`M${p0[0].toFixed(2)},${p0[1].toFixed(2)}L${tipX.toFixed(2)},${tipY.toFixed(2)}`];

        // Decompose the speed into pennants / full barbs / half barbs.
        let rem = speed;
        const nPennant = Math.floor(rem / o.pennant); rem -= nPennant * o.pennant;
        const nFull    = Math.floor(rem / o.full);    rem -= nFull * o.full;
        const nHalf    = Math.round(rem / o.half);

        const spacing  = L / 6;      // distance between successive barbs
        const barbLen  = L * 0.55;
        let off = 0;                 // distance back from the tip

        for (let n = 0; n < nPennant; n++) {
          const bx = tipX - dirX * off,           by = tipY - dirY * off;
          const cx = tipX - dirX * (off + spacing), cy = tipY - dirY * (off + spacing);
          const tri = document.createElementNS(NS, 'polygon');
          tri.setAttribute('points',
            `${bx.toFixed(2)},${by.toFixed(2)} `
            + `${(bx + perpX * barbLen).toFixed(2)},${(by + perpY * barbLen).toFixed(2)} `
            + `${cx.toFixed(2)},${cy.toFixed(2)}`);
          tri.setAttribute('fill', stroke);
          group.appendChild(tri);
          off += spacing * 1.6;
        }
        // A pennant sits flush against the tip; barbs need a gap after one.
        if (nPennant > 0) off += spacing * 0.4;

        for (let n = 0; n < nFull; n++) {
          const bx = tipX - dirX * off, by = tipY - dirY * off;
          d.push(`M${bx.toFixed(2)},${by.toFixed(2)}`
            + `L${(bx + perpX * barbLen - dirX * spacing * 0.6).toFixed(2)},`
            + `${(by + perpY * barbLen - dirY * spacing * 0.6).toFixed(2)}`);
          off += spacing;
        }
        for (let n = 0; n < nHalf; n++) {
          // Half barbs never sit at the very tip — shift in by one slot when alone.
          if (off === 0) off = spacing;
          const bx = tipX - dirX * off, by = tipY - dirY * off;
          d.push(`M${bx.toFixed(2)},${by.toFixed(2)}`
            + `L${(bx + perpX * barbLen * 0.5 - dirX * spacing * 0.3).toFixed(2)},`
            + `${(by + perpY * barbLen * 0.5 - dirY * spacing * 0.3).toFixed(2)}`);
          off += spacing;
        }

        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', d.join(''));
        path.setAttribute('stroke', stroke);
        path.setAttribute('stroke-width', o.linewidth);
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('fill', 'none');
        group.appendChild(path);
      }
    }
  }
}
