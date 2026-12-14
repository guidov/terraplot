import * as THREE from 'three';
import { computeContourGeometry, isolineRuns, chaikinSmooth } from './contourGeom.js';
import { resolveColormap } from './colormaps.js';
import { latLngToXyz, lineMesh } from './sphere.js';

/**
 * Contour isolines on the globe — ax.contour() in cartopy/matplotlib.
 *
 * Geometry comes from the shared computeContourGeometry() generator, the same
 * rings the banded fills use, so lines sit exactly on the band boundaries when
 * both use the same levels.
 */
export class ContourLayer {
  constructor(lons, lats, field, options, globeRadius) {
    const {
      levels    = 8,
      cmap      = null,
      color     = '#ffffff',
      alpha     = 0.9,
      zorder    = 1,
      chaikin   = 2,   // corner-cutting passes on each line (0 = off)
      linewidth = 1,   // px; above 1 renders screen-space fat lines
    } = options;

    const r = globeRadius * (1.006 + zorder * 0.001);
    const geom = computeContourGeometry(lons, lats, field, { ...options, levels });
    const colorFn = cmap ? resolveColormap(cmap) : null;
    const lineColor = new THREE.Color(color);

    const positions = [];
    const colors = [];
    for (const { value, runs } of isolineRuns(geom)) {
      if (colorFn) {
        const [cr, cg, cb] = colorFn(Math.max(0, Math.min(1, geom.norm.norm(value))));
        lineColor.setRGB(cr / 255, cg / 255, cb / 255, THREE.SRGBColorSpace);
      }
      const { r: cr, g: cg, b: cb } = lineColor;
      for (const run of runs) {
        const line = chaikin > 0 ? chaikinSmooth(run, chaikin) : run;
        for (let k = 0; k < line.length - 1; k++) {
          const [lon0, lat0] = line[k];
          const [lon1, lat1] = line[k + 1];
          // Regional grids can hold a jump across the antimeridian; cyclic
          // ring lons are grid-continuous and never wrap.
          if (!geom.cyclic && Math.abs(lon1 - lon0) > 180) continue;
          positions.push(...latLngToXyz(lat0, lon0, r), ...latLngToXyz(lat1, lon1, r));
          colors.push(cr, cg, cb, cr, cg, cb);
        }
      }
    }
    this.mesh = lineMesh(positions, { colors, linewidth, opacity: alpha });
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
