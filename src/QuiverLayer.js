/**
 * Vector layers for GeoMap: arrows (ax.quiver) and wind barbs (ax.barbs),
 * drawn as SVG through the map projection.
 *
 * u and v are the eastward and northward components on the lon/lat grid,
 * nested [j][i] or flat row-major. Each vector is turned into a screen heading
 * from the projected images of short eastward and northward steps of equal
 * ground length, so arrows keep their true direction under any projection and
 * at any latitude.
 */
import { resolveColormap } from './colormaps.js';
import { flattenField, resolveRange } from './grid.js';

const NS = 'http://www.w3.org/2000/svg';

const QUIVER_DEFAULTS = {
  density:   null,    // grid stride; null aims for about 30 arrows across
  scale:     18,      // px length of an arrow at the top of the speed range
  color:     'rgba(255,255,255,0.85)',
  cmap:      null,    // colour arrows by speed instead
  linewidth: 1.0,
  headSize:  3.0,     // px
  vmin:      null,
  vmax:      null,
};

const BARB_DEFAULTS = {
  density:   null,    // grid stride; null aims for about 24 barbs across
  length:    8,       // px staff length
  color:     'rgba(226,232,240,0.95)',
  cmap:      null,
  linewidth: 1.0,
  pennant:   50,      // speed per pennant (triangle)
  full:      10,      // speed per full barb
  half:      5,       // speed per half barb
  flip:      false,   // barbs on the other side (southern-hemisphere convention)
  vmin:      null,
  vmax:      null,
};

/** Shared grid walk: flattened components, speed range and stroke colour. */
class VectorGrid {
  constructor(lons, lats, u, v, opts) {
    this.lons = lons;
    this.lats = lats;
    const nlon = lons.length, nlat = lats.length;
    this.u = flattenField(u, nlat, nlon);
    this.v = flattenField(v, nlat, nlon);
    const speed = this.u.map((uk, k) => Math.hypot(uk, this.v[k]));
    [this.minSpeed, this.maxSpeed] = resolveRange(speed, opts.vmin, opts.vmax);
    this.colorFn = opts.cmap ? resolveColormap(opts.cmap) : null;
    this.color = opts.color;
  }

  stroke(speed) {
    if (!this.colorFn) return this.color;
    const t = (speed - this.minSpeed) / ((this.maxSpeed - this.minSpeed) || 1);
    return `rgb(${this.colorFn(Math.max(0, Math.min(1, t))).join(',')})`;
  }

  /** Visit every `density`-th grid point holding a finite vector. */
  *points(density) {
    const nlon = this.lons.length, nlat = this.lats.length;
    for (let j = 0; j < nlat; j += density) {
      for (let i = 0; i < nlon; i += density) {
        const k = j * nlon + i;
        const u = this.u[k], v = this.v[k];
        if (Number.isFinite(u) && Number.isFinite(v)) yield { lon: this.lons[i], lat: this.lats[j], u, v };
      }
    }
  }
}

/**
 * Screen position of (lon, lat) and the unit screen direction of the vector
 * (u east, v north) there, or null where the point or its heading does not
 * project (off the map, or at a pole where east is undefined).
 */
function screenVector(projectFn, lon, lat, u, v) {
  const p0 = projectFn([lon, lat]);
  const coslat = Math.cos(lat * Math.PI / 180);
  if (!isFinitePoint(p0) || coslat < 1e-6) return null;
  const d = 0.1;                                   // degrees of latitude
  const north = lat + d <= 90 ? d : -d;            // step south at the pole edge
  const pe = projectFn([lon + d / coslat, lat]);
  const pn = projectFn([lon, lat + north]);
  if (!isFinitePoint(pe) || !isFinitePoint(pn)) return null;
  const sign = Math.sign(north);
  const dx = (pe[0] - p0[0]) * u + (pn[0] - p0[0]) * sign * v;
  const dy = (pe[1] - p0[1]) * u + (pn[1] - p0[1]) * sign * v;
  const len = Math.hypot(dx, dy);
  if (!(len > 0)) return null;
  return { p0, dir: [dx / len, dy / len] };
}

function isFinitePoint(p) {
  return p != null && Number.isFinite(p[0]) && Number.isFinite(p[1]);
}

function svg(tag, attrs) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

export class QuiverLayer {
  constructor(lons, lats, u, v, options = {}) {
    this._opts = { ...QUIVER_DEFAULTS, ...options };
    this._grid = new VectorGrid(lons, lats, u, v, this._opts);
  }

  /** Render arrows into `group`, replacing its contents. */
  render(group, projectFn) {
    const o = this._opts, grid = this._grid;
    group.replaceChildren();
    const density = o.density ?? Math.max(1, Math.round(grid.lons.length / 30));

    for (const { lon, lat, u, v } of grid.points(density)) {
      const speed = Math.hypot(u, v);
      if (speed === 0) continue;
      const sv = screenVector(projectFn, lon, lat, u, v);
      if (!sv) continue;
      const length = (Math.min(speed, grid.maxSpeed) / grid.maxSpeed) * o.scale;
      const [ux, uy] = sv.dir;
      const stroke = grid.stroke(speed);

      // Centred on the grid point so the arrow's visual mass stays anchored.
      const x0 = sv.p0[0] - ux * length / 2, y0 = sv.p0[1] - uy * length / 2;
      const x1 = sv.p0[0] + ux * length / 2, y1 = sv.p0[1] + uy * length / 2;
      group.appendChild(svg('line', {
        x1: x0, y1: y0, x2: x1, y2: y1,
        stroke, 'stroke-width': o.linewidth, 'stroke-linecap': 'round',
      }));

      const ang = Math.atan2(uy, ux), hs = o.headSize;
      const h1 = [x1 - hs * Math.cos(ang - Math.PI / 7), y1 - hs * Math.sin(ang - Math.PI / 7)];
      const h2 = [x1 - hs * Math.cos(ang + Math.PI / 7), y1 - hs * Math.sin(ang + Math.PI / 7)];
      group.appendChild(svg('polygon', { points: `${x1},${y1} ${h1} ${h2}`, fill: stroke }));
    }
  }
}

/**
 * Meteorological wind barbs. The staff points to where the wind comes FROM,
 * with a pennant per 50, a full barb per 10 and a half barb per 5 (in the
 * units of u/v, knots by convention) at its far end. Calm, below half a half
 * barb, draws an open circle.
 */
export class BarbLayer {
  constructor(lons, lats, u, v, options = {}) {
    this._opts = { ...BARB_DEFAULTS, ...options };
    this._grid = new VectorGrid(lons, lats, u, v, this._opts);
  }

  /** Render barbs into `group`, replacing its contents. */
  render(group, projectFn) {
    const o = this._opts, grid = this._grid;
    group.replaceChildren();
    const density = o.density ?? Math.max(1, Math.round(grid.lons.length / 24));
    const L = o.length;
    const f2 = n => n.toFixed(2);

    for (const { lon, lat, u, v } of grid.points(density)) {
      const speed = Math.hypot(u, v);
      const stroke = grid.stroke(speed);

      if (speed < o.half / 2) {
        const p0 = projectFn([lon, lat]);
        if (!isFinitePoint(p0)) continue;
        group.appendChild(svg('circle', {
          cx: p0[0], cy: p0[1], r: 2.5, fill: 'none', stroke, 'stroke-width': o.linewidth,
        }));
        continue;
      }

      // The staff points upwind: the reversed wind vector.
      const sv = screenVector(projectFn, lon, lat, -u, -v);
      if (!sv) continue;
      const [dirX, dirY] = sv.dir;
      const side = o.flip ? -1 : 1;
      const perpX = -dirY * side, perpY = dirX * side;
      const [x0, y0] = sv.p0;
      const tipX = x0 + dirX * L, tipY = y0 + dirY * L;
      const d = [`M${f2(x0)},${f2(y0)}L${f2(tipX)},${f2(tipY)}`];

      let rem = speed;
      const nPennant = Math.floor(rem / o.pennant); rem -= nPennant * o.pennant;
      const nFull    = Math.floor(rem / o.full);    rem -= nFull * o.full;
      const nHalf    = Math.round(rem / o.half);

      const spacing = L / 6;      // distance between successive barbs
      const barbLen = L * 0.55;
      let off = 0;                // distance back from the tip
      const at = dist => [tipX - dirX * dist, tipY - dirY * dist];

      for (let n = 0; n < nPennant; n++) {
        const [bx, by] = at(off);
        const [cx, cy] = at(off + spacing);
        group.appendChild(svg('polygon', {
          points: `${f2(bx)},${f2(by)} ${f2(bx + perpX * barbLen)},${f2(by + perpY * barbLen)} ${f2(cx)},${f2(cy)}`,
          fill: stroke,
        }));
        off += spacing * 1.6;
      }
      // A pennant sits flush against the tip; barbs need a gap after one.
      if (nPennant > 0) off += spacing * 0.4;

      for (let n = 0; n < nFull; n++) {
        const [bx, by] = at(off);
        d.push(`M${f2(bx)},${f2(by)}L${f2(bx + perpX * barbLen - dirX * spacing * 0.6)},`
          + `${f2(by + perpY * barbLen - dirY * spacing * 0.6)}`);
        off += spacing;
      }
      for (let n = 0; n < nHalf; n++) {
        if (off === 0) off = spacing;   // a lone half barb never sits at the tip
        const [bx, by] = at(off);
        d.push(`M${f2(bx)},${f2(by)}L${f2(bx + perpX * barbLen * 0.5 - dirX * spacing * 0.3)},`
          + `${f2(by + perpY * barbLen * 0.5 - dirY * spacing * 0.3)}`);
        off += spacing;
      }

      group.appendChild(svg('path', {
        d: d.join(''), stroke, 'stroke-width': o.linewidth, 'stroke-linecap': 'round', fill: 'none',
      }));
    }
  }
}
