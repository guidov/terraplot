import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { computeContourGeometry, splitRingAtBorders, chaikinSmooth } from './contourGeom.js';
import { resolveColormap } from './colormaps.js';

/**
 * Contour isolines — equivalent to ax.contour() in cartopy/matplotlib.
 *
 * Geometry comes from the shared computeContourGeometry() generator — the
 * exact same rings that polygon contourf fills use — so lines land precisely
 * on the fill band boundaries when both use the same levels.
 */
export class ContourLayer {
  constructor(lons, lats, field, options, globeRadius) {
    const {
      levels       = 8,
      cmap         = null,
      color        = '#ffffff',
      alpha        = 0.9,
      vmin         = null,
      vmax         = null,
      zorder       = 1,
      smoothFactor = 4,   // bilinear upsample before contouring (1 = off)
      chaikin      = 2,   // corner-cutting iterations on output rings (0 = off)
      linewidth    = 1,   // px; > 1 renders as screen-space fat lines
    } = options;

    const r = globeRadius * (1.006 + zorder * 0.001);

    const geom = computeContourGeometry(lons, lats, field, {
      levels, vmin, vmax, smoothFactor, chaikin,
    });
    const { minV, range, rawRings, cyclic, toLonLat } = geom;

    const colorFn  = cmap ? resolveColormap(cmap) : null;

    const positions = [];
    const vertColors = [];

    for (const c of rawRings) {
      const t = (c.value - minV) / range;
      const [cr, cg, cb] = colorFn
        ? colorFn(Math.max(0, Math.min(1, t)))
        : parseColor(color);
      const rn = cr / 255, gn = cg / 255, bn = cb / 255;

      for (const ring of c.polygons) {
        // Split RAW rings at grid-border closings first — smoothing later
        // would shift those artifacts inward where no border test catches
        // them (they drew as vertical seam lines on cyclic grids).
        for (const run of splitRingAtBorders(ring, geom.wNlon, geom.wNlat, cyclic)) {
          const smoothed = chaikin > 0 ? chaikinSmooth(run, chaikin) : run;

          for (let k = 0; k < smoothed.length - 1; k++) {
            const [lon0, lat0] = toLonLat(smoothed[k][0],   smoothed[k][1]);
            const [lon1, lat1] = toLonLat(smoothed[k+1][0], smoothed[k+1][1]);

            // Antimeridian chord guard (regional grids only — cyclic ring
            // lons are grid-continuous, never wrapping).
            if (!cyclic && Math.abs(lon1 - lon0) > 180) continue;

            positions.push(...latlngToXyz(lat0, lon0, r), ...latlngToXyz(lat1, lon1, r));
            vertColors.push(rn, gn, bn, rn, gn, bn);
          }
        }
      }
    }

    // WebGL ignores linewidth on thin lines; widths > 1 px render as
    // screen-space fat lines.
    if (linewidth > 1) {
      const geo2 = new LineSegmentsGeometry().setPositions(positions);
      geo2.setColors(vertColors);
      const mat2 = new LineMaterial({
        vertexColors: true,
        transparent: alpha < 1,
        opacity: alpha,
        linewidth,
        dashed: false,
      });
      mat2.resolution.set(
        (typeof window !== 'undefined' && window.innerWidth)  || 800,
        (typeof window !== 'undefined' && window.innerHeight) || 600);
      this.mesh = new LineSegments2(geo2, mat2);
      this.mesh.computeLineDistances();
      this._geo = geo2;
      this._mat = mat2;
    } else {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color',    new THREE.Float32BufferAttribute(vertColors, 3));

      this.mesh = new THREE.LineSegments(geo,
        new THREE.LineBasicMaterial({ vertexColors: true, transparent: alpha < 1, opacity: alpha }),
      );
      this._geo = geo;
      this._mat = this.mesh.material;
    }
  }

  dispose() {
    this._geo.dispose();
    this._mat.dispose();
  }
}

// ── helpers ───────────────────────────────────────────────────────────────────

function parseColor(css) {
  // THREE.Color accepts any CSS colour (named, #hex, rgb(), hsl()).
  const c = new THREE.Color(css);
  return [Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255)];
}

function latlngToXyz(lat, lng, r) {
  const phi   = (90 - lat)   * (Math.PI / 180);
  const theta = (lng + 180)  * (Math.PI / 180);
  return [
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta),
  ];
}
