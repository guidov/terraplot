/**
 * GeoMap — 2D flat cartographic map with interactive tooltips.
 *
 * Projections (via d3-geo): PlateCarree/Equirectangular, Mercator, Orthographic,
 * NaturalEarth, Stereographic, AzimuthalEqualArea, Albers/ConicEqualArea,
 * LambertConformal, Gnomonic.
 *
 * Same field API as GeoSphere: pcolormesh(), contourf(), contour(), addFeature().
 * Adds mpld3-style hover tooltip: lat, lon, field value.
 *
 * Rendering:
 *   - canvas  → rasterized field (pcolormesh / contourf) via projection.invert()
 *   - SVG     → geographic features + contour isolines via d3 geoPath
 *   - tooltip → floating div, updates on mousemove
 */

import {
  geoEquirectangular, geoMercator, geoOrthographic, geoNaturalEarth1,
  geoStereographic, geoAzimuthalEqualArea, geoAzimuthalEquidistant,
  geoConicEqualArea, geoConicConformal, geoConicEquidistant,
  geoTransverseMercator, geoEqualEarth,
  geoGnomonic, geoPath, geoGraticule, geoDistance, geoInterpolate, geoArea,
} from 'd3-geo';
import {
  geoRobinson, geoMollweide, geoMiller, geoSinusoidal, geoNaturalEarth2,
  geoEckert1, geoEckert2, geoEckert3, geoEckert4, geoEckert5, geoEckert6,
  geoAitoff, geoHammer, geoWinkel3, geoBonne, geoPolyconic, geoLagrange,
  geoCylindricalEqualArea, geoVanDerGrinten, geoTimes, geoSatellite,
  geoInterruptedHomolosine, geoInterruptedMollweide, geoInterruptedSinusoidal,
  geoInterruptedBoggs, geoInterruptedSinuMollweide,
} from 'd3-geo-projection';
import { resolveColormap } from './colormaps.js';
import { computeContourGeometry, splitRingAtBorders, chaikinSmooth } from './contourGeom.js';
import { FEATURE_URLS, AREAL_FEATURES, FEATURE_FILLS, featureUrl } from './features.js';
import { QuiverLayer, BarbLayer } from './QuiverLayer.js';

// ── Projection registry ────────────────────────────────────────────────────

const PROJ_REGISTRY = {
  // ── cylindrical ──
  equirectangular:          geoEquirectangular,
  platecarree:              geoEquirectangular,
  mercator:                 geoMercator,
  transversemercator:       geoTransverseMercator,
  miller:                   geoMiller,
  cylindricalequalarea:     geoCylindricalEqualArea,
  lambertcylindrical:       geoCylindricalEqualArea,

  // ── pseudocylindrical ──
  naturalearth:             geoNaturalEarth1,
  naturalearth1:            geoNaturalEarth1,
  naturalearth2:            geoNaturalEarth2,
  robinson:                 geoRobinson,
  mollweide:                geoMollweide,
  sinusoidal:               geoSinusoidal,
  equalearth:               geoEqualEarth,
  eckert1:                  geoEckert1,
  eckert2:                  geoEckert2,
  eckert3:                  geoEckert3,
  eckert4:                  geoEckert4,
  eckert5:                  geoEckert5,
  eckert6:                  geoEckert6,

  // ── azimuthal ──
  orthographic:             geoOrthographic,
  stereographic:            geoStereographic,
  azimuthalequalarea:       geoAzimuthalEqualArea,
  equalarea:                geoAzimuthalEqualArea,
  lambertazimuthalequalarea: geoAzimuthalEqualArea,
  azimuthalequidistant:     geoAzimuthalEquidistant,
  gnomonic:                 geoGnomonic,
  nearsideperspective:      geoSatellite,
  satellite:                geoSatellite,

  // ── conic ──
  conicequalarea:           geoConicEqualArea,
  coniquequalarea:          geoConicEqualArea,   // legacy typo — kept for back-compat
  albersequalarea:          geoConicEqualArea,
  albers:                   geoConicEqualArea,
  conicconformal:           geoConicConformal,
  lambertconformal:         geoConicConformal,
  conicequidistant:         geoConicEquidistant,
  equidistantconic:         geoConicEquidistant,

  // ── other / interrupted ──
  aitoff:                   geoAitoff,
  hammer:                   geoHammer,
  winkeltripel:             geoWinkel3,
  winkel3:                  geoWinkel3,
  bonne:                    geoBonne,
  polyconic:                geoPolyconic,
  lagrange:                 geoLagrange,
  vandergrinten:            geoVanDerGrinten,
  times:                    geoTimes,
  interruptedgoodehomolosine: geoInterruptedHomolosine,
  interruptedhomolosine:    geoInterruptedHomolosine,
  interruptedmollweide:     geoInterruptedMollweide,
  interruptedsinusoidal:    geoInterruptedSinusoidal,
  interruptedboggs:         geoInterruptedBoggs,
  interruptedsinumollweide: geoInterruptedSinuMollweide,
};

// Projections that accept .parallels([lat1, lat2])
const CONIC_PROJECTIONS = new Set([
  'conicequalarea', 'coniquequalarea', 'albersequalarea', 'albers',
  'conicconformal', 'lambertconformal', 'conicequidistant', 'equidistantconic',
]);

// Projections whose natural clip is a hemisphere disc
const AZIMUTHAL_PROJECTIONS = new Set([
  'orthographic', 'stereographic', 'azimuthalequalarea', 'equalarea',
  'lambertazimuthalequalarea', 'azimuthalequidistant', 'gnomonic',
  'nearsideperspective', 'satellite',
]);

export const PROJECTION_NAMES = Object.keys(PROJ_REGISTRY);

function normalizeProjName(name) {
  return (name || 'equirectangular').toLowerCase().replace(/[\s_-]/g, '');
}

function resolveProjection(name) {
  const key = normalizeProjName(name);
  const ctor = PROJ_REGISTRY[key];
  if (!ctor) {
    console.warn(`[GeoMap] Unknown projection '${name}' — falling back to equirectangular. `
      + `Known: ${PROJECTION_NAMES.join(', ')}`);
    return geoEquirectangular;
  }
  return ctor;
}

// Max raster width — canvas is upscaled via CSS for display (GPU-accelerated).
// Keeps rasterization fast even on large viewports.
const RASTER_CAP = 960;

// ── GeoMap ─────────────────────────────────────────────────────────────────

export class GeoMap {
  /**
   * @param {string|Element} container  CSS selector or DOM element
   * @param {object} options
   * @param {string}   options.projection   Projection name (default 'equirectangular')
   * @param {string}   options.background   Background color (default '#090912')
   * @param {boolean}  options.graticule    Draw lat/lon grid (default true)
   * @param {string}   options.graticuleColor
   * @param {number[]} options.center       [lon, lat] map center (default [0,0])
   * @param {number[]} options.rotate       [λ,φ,γ] explicit d3 rotation (overrides center)
   * @param {boolean}  options.tooltip      Enable hover tooltip (default true)
   */
  constructor(container, options = {}) {
    this._el = typeof container === 'string'
      ? document.querySelector(container)
      : container;

    const {
      projection     = 'equirectangular',
      background     = '#090912',
      graticule      = true,
      graticuleColor = 'rgba(255,255,255,0.09)',
      center         = [0, 0],
      rotate         = null,
      tooltip        = true,
      interactive    = true,
      // extent: [lon0, lon1, lat0, lat1] — zoom to a region (like cartopy set_extent)
      extent         = null,
      // Projection parameters (cartopy-style)
      parallels      = null,   // [lat1, lat2] for conic projections
      clipAngle      = null,   // degrees — azimuthal clip disc
      distance       = null,   // satellite / NearsidePerspective: multiples of Earth radius
      tilt           = null,   // satellite tilt in degrees
      precision      = null,   // adaptive resampling precision
    } = options;

    this._background     = background;
    this._layers         = [];   // {id, type, lons?, lats?, field?, opts?, svgGroup?}
    this._featureGroups  = [];   // {type, opts, svgGroup, geojson?}
    this._markers        = [];   // {lat, lon, opts, svgEl}
    this._titleEl        = null;
    this._clickHandlers  = [];
    this._nextId         = 0;
    this._fieldData      = null;
    this._gratEl         = null;
    this._activeAnims    = [];
    this._extent         = extent || null;
    this._projName       = projection;
    this._projKey        = normalizeProjName(projection);
    this._projParams     = { parallels, clipAngle, distance, tilt, precision };
    this._bgImageData    = null;
    this._gridlines      = null;   // { opts, svgGroup, labelGroup }
    this._geoLayers      = [];     // plot/scatter/text/geojson/barbs overlays

    const rect = this._el.getBoundingClientRect();
    this._w = rect.width  || 900;
    this._h = rect.height || 500;

    // Only establish a positioning context when the container doesn't already
    // have one — forcing `position: relative` over an author's
    // `position: absolute; inset: 0` collapses the box (height 0), and with
    // overflow: hidden that clips the entire map (canvas + SVG) away.
    const pos = getComputedStyle(this._el).position;
    if (pos === 'static') this._el.style.position = 'relative';
    this._el.style.overflow = 'hidden';
    this._el.style.background = background;

    // ── Canvas (rasterized field) ────────────────────────────────────────
    this._canvas = document.createElement('canvas');
    this._canvas.width  = this._w;
    this._canvas.height = this._h;
    Object.assign(this._canvas.style, { position: 'absolute', top: '0', left: '0' });
    this._el.appendChild(this._canvas);
    this._ctx = this._canvas.getContext('2d');

    // ── SVG (features + isolines) ────────────────────────────────────────
    const NS = 'http://www.w3.org/2000/svg';
    this._NS = NS;
    this._svg = document.createElementNS(NS, 'svg');
    this._svg.setAttribute('width',  this._w);
    this._svg.setAttribute('height', this._h);
    Object.assign(this._svg.style, {
      position: 'absolute', top: '0', left: '0', pointerEvents: 'none',
    });
    this._el.appendChild(this._svg);

    // ── Tooltip ──────────────────────────────────────────────────────────
    if (tooltip) {
      this._tip = document.createElement('div');
      Object.assign(this._tip.style, {
        position: 'absolute', pointerEvents: 'none', display: 'none',
        background: 'rgba(8,8,20,0.88)', color: '#e2e8f0',
        font: '12px/1.6 ui-monospace,"Cascadia Code",monospace',
        padding: '6px 10px', borderRadius: '5px', whiteSpace: 'pre',
        border: '1px solid rgba(255,255,255,0.18)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.5)', zIndex: '10',
      });
      this._el.appendChild(this._tip);
      this._canvas.addEventListener('mousemove',  this._onMove.bind(this));
      this._canvas.addEventListener('mouseleave', () => { this._tip.style.display = 'none'; });
    }

    // Forward clicks to user handlers — pointer-events on canvas are on by default
    this._canvas.style.pointerEvents = 'auto';
    this._canvas.addEventListener('click', this._onClick.bind(this));

    // Interactive drag-to-pan and scroll-to-zoom
    if (interactive) this._setupInteraction();

    // Auto-resize on container changes — keeps projection fitted to new size
    this._resizeObs = new ResizeObserver(() => this._handleResize());
    this._resizeObs.observe(this._el);

    // ── d3-geo projection ────────────────────────────────────────────────
    this._proj = resolveProjection(projection)();
    this._applyProjParams();
    this._proj.fitSize([this._w, this._h], { type: 'Sphere' });

    if (rotate && this._proj.rotate) {
      this._proj.rotate(rotate);
    } else if ((center[0] !== 0 || center[1] !== 0) && this._proj.rotate) {
      // d3-geo rotation is [−λ, −φ, 0] for centering on [λ, φ]
      this._proj.rotate([-center[0], -center[1], 0]);
    }

    // Regional extent — refit projection to a lon/lat bounding box
    if (extent) {
      const [lon0, lon1, lat0, lat1] = extent;
      const pad = Math.min(this._w, this._h) * 0.04;  // 4% padding
      const bboxGeo = {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [[[lon0, lat0], [lon0, lat1], [lon1, lat1], [lon1, lat0], [lon0, lat0]]],
        },
      };
      this._proj.fitExtent([[pad, pad], [this._w - pad, this._h - pad]], bboxGeo);
    }

    this._path = geoPath().projection(this._proj);

    // Sphere background fill (clips to projection boundary).  Lives in its own
    // SVG inserted BEFORE the raster canvas — otherwise its opaque fill paints
    // over the canvas and hides every field layer.
    this._sphereSvg = document.createElementNS(NS, 'svg');
    this._sphereSvg.setAttribute('width',  this._w);
    this._sphereSvg.setAttribute('height', this._h);
    Object.assign(this._sphereSvg.style, {
      position: 'absolute', top: '0', left: '0', pointerEvents: 'none',
    });
    this._sphereEl = document.createElementNS(NS, 'path');
    this._sphereEl.setAttribute('d', this._path({ type: 'Sphere' }));
    this._sphereEl.setAttribute('fill', background);
    this._sphereEl.setAttribute('stroke', 'rgba(255,255,255,0.25)');
    this._sphereEl.setAttribute('stroke-width', '1');
    this._sphereSvg.appendChild(this._sphereEl);
    this._el.insertBefore(this._sphereSvg, this._canvas);

    // Graticule grid
    if (graticule) {
      this._gratEl = document.createElementNS(NS, 'path');
      this._gratEl.setAttribute('d', this._path(geoGraticule()()));
      this._gratEl.setAttribute('fill', 'none');
      this._gratEl.setAttribute('stroke', graticuleColor);
      this._gratEl.setAttribute('stroke-width', '0.5');
      this._svg.appendChild(this._gratEl);
    }

    // Optional photographic background under the field layers
    if (options.earthSurface === 'satellite') {
      this.addBackgroundImage('https://unpkg.com/three-globe/example/img/earth-night.jpg');
    } else if (options.earthSurface === 'shaded_relief' || options.earthSurface === 'stock') {
      this.addBackgroundImage('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg');
    }
  }

  // ── Public field API (matches GeoSphere) ──────────────────────────────────

  /**
   * Smooth colour-filled field.  Equivalent to ax.pcolormesh() in cartopy.
   * @param {number[]} lons   1D lon array, ascending
   * @param {number[]} lats   1D lat array, ascending or descending
   * @param {Array}    field  2D array field[j][i] or flat TypedArray
   * @param {object}   opts   { cmap, alpha, vmin, vmax, name, units }
   * @returns {number} layer id
   */
  pcolormesh(lons, lats, field, opts = {}) {
    const id = ++this._nextId;
    const { cmap = 'viridis', alpha = 0.85, vmin = null, vmax = null } = opts;
    const pd = _prepField(lons, lats, field, vmin, vmax);
    this._rasterize(pd, lons, lats, resolveColormap(cmap), alpha, null);
    this._storeField(lons, lats, pd, opts);
    this._layers.push({ id, type: 'pcolormesh', lons, lats, field, opts });
    return id;
  }

  /**
   * Banded colour-filled field — equivalent to ax.contourf() in cartopy.
   * Rendered as SVG polygons from the SAME marching-squares rings as
   * contour() isolines (see contourGeom.js), so band boundaries and isolines
   * coincide exactly when given the same levels.
   * @param {number|number[]} opts.levels  Number of bands, or explicit edges
   */
  contourf(lons, lats, field, opts = {}) {
    const id = ++this._nextId;
    const { cmap = 'viridis', alpha = 0.85, levels = 12, vmin = null, vmax = null } = opts;
    const pd = _prepField(lons, lats, field, vmin, vmax);
    this._rasterize(pd, lons, lats, resolveColormap(cmap), alpha, levels);
    this._storeField(lons, lats, pd, opts);
    this._layers.push({ id, type: 'contourf', lons, lats, field, opts });
    return id;
  }

  /**
   * Contour isolines rendered as SVG paths projected through the map.
   * Equivalent to ax.contour() in cartopy.
   */
  contour(lons, lats, field, opts = {}) {
    const id = ++this._nextId;
    const g = this._renderContourSvg(lons, lats, field, opts);
    this._svg.appendChild(g);
    this._layers.push({ id, type: 'contour', lons, lats, field, opts, svgGroup: g });
    return id;
  }

  /**
   * Add a geographic feature (coastlines, borders) as SVG paths.
   * GeoJSON is fetched once and cached for reprojection on setExtent().
   * @param {string} type   'coastlines' | 'borders'
   * @param {object} opts   { color, linewidth, opacity, url }
   */
  addFeature(type, opts = {}) {
    const areal = AREAL_FEATURES.has(type);
    const defaultColor = type === 'coastlines'
      ? 'rgba(200,220,255,0.85)'
      : areal ? 'none' : 'rgba(180,180,200,0.5)';
    const {
      color = defaultColor, linewidth = 0.8, opacity = 1, url = null,
      // Areal features (land/ocean/lakes) fill by default; line features don't.
      fill = areal ? FEATURE_FILLS[type] : 'none',
      scale = '110m',
    } = opts;

    // Idempotent: if a group of this type already exists, just update its style
    const existing = this._featureGroups.find(fg => fg.type === type);
    if (existing) {
      existing.opts = { color, linewidth, opacity, fill };
      existing.svgGroup.setAttribute('opacity', String(opacity));
      if (existing.geojson) this._renderFeature(existing);
      return this;
    }

    const resolvedUrl = url || featureUrl(type, scale);
    if (!resolvedUrl) { console.warn(`[GeoMap] No URL for feature: ${type}`); return this; }

    const NS  = this._NS;
    const g   = document.createElementNS(NS, 'g');
    g.setAttribute('class', `tp-feature-${type}`);
    g.setAttribute('opacity', String(opacity));

    // Filled basemap polygons (land/ocean/lakes) belong UNDER the field, and
    // pcolormesh rasterizes to a canvas that sits between _sphereSvg and _svg.
    // Appending them to _svg would paint an opaque fill straight over the data,
    // so they go into the sphere layer beneath the canvas instead.
    const filled = areal && fill && fill !== 'none';
    (filled ? this._sphereSvg : this._svg).appendChild(g);

    const fg = { type, opts: { color, linewidth, opacity, fill }, svgGroup: g, geojson: null };
    this._featureGroups.push(fg);

    fetch(resolvedUrl)
      .then(r => r.json())
      .then(geo => {
        fg.geojson = geo;
        this._renderFeature(fg);
      })
      .catch(err => console.warn(`[GeoMap] Feature fetch failed for ${type}:`, err));
    return this;
  }

  /**
   * Vector field arrows — equivalent to ax.quiver() in cartopy.
   * @param {number[]} lons   1D lon array
   * @param {number[]} lats   1D lat array
   * @param {Array}    u      east-west wind component (2D or flat)
   * @param {Array}    v      north-south wind component (2D or flat)
   * @param {object}   opts   { density, scale, color, cmap, linewidth, headSize, vmin, vmax }
   * @returns {number} layer id
   */
  quiver(lons, lats, u, v, opts = {}) {
    const id = ++this._nextId;
    const NS = this._NS;
    const g  = document.createElementNS(NS, 'g');
    g.setAttribute('class', `tp-quiver-${id}`);
    this._svg.appendChild(g);

    const layer = new QuiverLayer(lons, lats, u, v, opts);
    layer.render(g, p => this._proj(p), this._w);
    this._layers.push({ id, type: 'quiver', lons, lats, u, v, opts, svgGroup: g, qLayer: layer });
    return id;
  }

  /**
   * Drop a labelled marker at a geographic point.
   * Equivalent to ax.plot(lon, lat, marker='*') in cartopy.
   * @returns {number} marker id (use clearMarker(id) to remove)
   */
  marker(lat, lon, opts = {}) {
    const {
      label  = null,
      color  = '#fbbf24',
      size   = 6,
      ringColor = 'rgba(0,0,0,0.85)',
    } = opts;

    const NS = this._NS;
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'tp-marker');

    const c = document.createElementNS(NS, 'circle');
    const ring = document.createElementNS(NS, 'circle');
    g.appendChild(ring);
    g.appendChild(c);

    let labelEl = null;
    if (label) {
      labelEl = document.createElementNS(NS, 'text');
      labelEl.setAttribute('font-size', '11');
      labelEl.setAttribute('font-family', 'system-ui, sans-serif');
      labelEl.setAttribute('fill', '#e2e8f0');
      labelEl.setAttribute('paint-order', 'stroke');
      labelEl.setAttribute('stroke', 'rgba(0,0,0,0.85)');
      labelEl.setAttribute('stroke-width', '3');
      labelEl.textContent = label;
      g.appendChild(labelEl);
    }

    const m = { lat, lon, color, size, ringColor, label, svgEl: g, circleEl: c, ringEl: ring, labelEl, id: ++this._nextId };
    this._markers.push(m);
    this._svg.appendChild(g);
    this._renderMarker(m);
    return m.id;
  }

  clearMarker(id) {
    const idx = this._markers.findIndex(m => m.id === id);
    if (idx < 0) return;
    this._markers[idx].svgEl.remove();
    this._markers.splice(idx, 1);
  }

  clearMarkers() {
    this._markers.forEach(m => m.svgEl.remove());
    this._markers = [];
  }

  _renderMarker(m) {
    const p = this._proj([m.lon, m.lat]);
    if (!p) { m.svgEl.style.display = 'none'; return; }
    m.svgEl.style.display = '';
    m.circleEl.setAttribute('cx', p[0]);
    m.circleEl.setAttribute('cy', p[1]);
    m.circleEl.setAttribute('r',  m.size);
    m.circleEl.setAttribute('fill', m.color);
    m.ringEl.setAttribute('cx', p[0]);
    m.ringEl.setAttribute('cy', p[1]);
    m.ringEl.setAttribute('r',  m.size + 2);
    m.ringEl.setAttribute('fill', 'none');
    m.ringEl.setAttribute('stroke', m.ringColor);
    m.ringEl.setAttribute('stroke-width', '2');
    if (m.labelEl) {
      m.labelEl.setAttribute('x', p[0] + m.size + 4);
      m.labelEl.setAttribute('y', p[1] + 4);
    }
  }

  /**
   * Register a click handler.  Receives { lat, lon, value, x, y } on every map click.
   * @returns {Function} unsubscribe function
   */
  onClick(fn) {
    this._clickHandlers.push(fn);
    return () => {
      const i = this._clickHandlers.indexOf(fn);
      if (i >= 0) this._clickHandlers.splice(i, 1);
    };
  }

  _onClick(e) {
    if (!this._clickHandlers.length) return;
    const rect = this._canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const coord = this._proj.invert([px, py]);
    if (!coord) return;
    const [lon, lat] = coord;
    if (!isFinite(lon) || !isFinite(lat)) return;
    let value = NaN;
    if (this._fieldData) {
      const fd = this._fieldData;
      value = _sample(lon, lat, fd.lons, fd.lats, fd.get, fd.nlon, fd.nlat);
    }
    for (const fn of this._clickHandlers) fn({ lat, lon, value, x: px, y: py });
  }

  _setupInteraction() {
    let dragging = false, dragMoved = false;
    let sx, sy, stx, sty;
    this._canvas.style.cursor = 'grab';

    this._canvas.addEventListener('mousedown', (e) => {
      dragging = true; dragMoved = false;
      sx = e.clientX; sy = e.clientY;
      const t = this._proj.translate();
      stx = t[0]; sty = t[1];
      this._canvas.style.cursor = 'grabbing';
      e.preventDefault();
    });

    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
      this._proj.translate([stx + dx, sty + dy]);
      this._redrawAll();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      this._canvas.style.cursor = 'grab';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    // Suppress click after drag
    this._canvas.addEventListener('click', (e) => {
      if (dragMoved) { e.stopImmediatePropagation(); dragMoved = false; }
    }, true);

    // Scroll-wheel zoom centred on cursor
    this._el.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      const rect = this._canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const s0 = this._proj.scale();
      const t0 = this._proj.translate();
      const s1 = s0 * factor;
      // Keep geographic point under cursor fixed
      const tx = mx - (mx - t0[0]) * (s1 / s0);
      const ty = my - (my - t0[1]) * (s1 / s0);
      this._proj.scale(s1).translate([tx, ty]);
      this._redrawAll();
    }, { passive: false });
  }

  _renderFeature(fg) {
    fg.svgGroup.innerHTML = '';
    if (fg.geojson && fg.geojson.features && fg.geojson.features.length > 0 && fg.geojson.features[0].geometry && fg.geojson.features[0].geometry.type === 'Point') {
      fg.geojson.features.forEach(f => {
        const name = f.properties.NAME || f.properties.name || f.properties.NAMEASCII;
        if (!name) return;
        const [lng, lat] = f.geometry.coordinates;
        const p = this._proj([lng, lat]);
        if (!p) return;
        if (p[0] < 0 || p[0] > this._w || p[1] < 0 || p[1] > this._h) return;

        const textEl = document.createElementNS(this._NS, 'text');
        textEl.setAttribute('x', String(p[0]));
        textEl.setAttribute('y', String(p[1]));
        textEl.setAttribute('font-size', '10');
        textEl.setAttribute('font-family', 'system-ui, sans-serif');
        textEl.setAttribute('font-weight', 'bold');
        textEl.setAttribute('fill', fg.opts.color || '#ffffff');
        textEl.setAttribute('text-anchor', 'middle');
        textEl.setAttribute('alignment-baseline', 'middle');
        textEl.setAttribute('paint-order', 'stroke');
        textEl.setAttribute('stroke', 'rgba(0,0,0,0.85)');
        textEl.setAttribute('stroke-width', '3');
        textEl.textContent = name;
        fg.svgGroup.appendChild(textEl);
      });
      return;
    }
    const el = document.createElementNS(this._NS, 'path');
    el.setAttribute('d', this._path(fg.geojson));
    el.setAttribute('fill', fg.opts.fill || 'none');
    el.setAttribute('stroke', fg.opts.color);
    el.setAttribute('stroke-width', String(fg.opts.linewidth));
    fg.svgGroup.appendChild(el);
  }


  // ── Projection parameters ─────────────────────────────────────────────────

  /** Apply cartopy-style projection parameters (parallels, clip angle, …). */
  _applyProjParams() {
    const { parallels, clipAngle, distance, tilt, precision } = this._projParams || {};
    const proj = this._proj;
    if (parallels && proj.parallels)      proj.parallels(parallels);
    if (clipAngle != null && proj.clipAngle) proj.clipAngle(clipAngle);
    if (distance  != null && proj.distance)  proj.distance(distance);
    if (tilt      != null && proj.tilt)      proj.tilt(tilt);
    if (precision != null && proj.precision) proj.precision(precision);
  }

  /** True when the active projection clips to a hemisphere-style disc. */
  get isAzimuthal() { return AZIMUTHAL_PROJECTIONS.has(this._projKey); }
  /** True when the active projection takes standard parallels. */
  get isConic()     { return CONIC_PROJECTIONS.has(this._projKey); }

  // ── Gridlines (cartopy ax.gridlines) ──────────────────────────────────────

  /**
   * Draw a lat/lon graticule, optionally with edge labels.
   * Equivalent to cartopy's ax.gridlines(draw_labels=True, xlocs=…, ylocs=…).
   *
   * @param {object} opts
   *   xlocs, ylocs   explicit meridian / parallel positions (arrays of degrees)
   *   xstep, ystep   regular spacing used when xlocs/ylocs are omitted (default 30)
   *   color, linewidth, linestyle ('-', '--', ':', '-.', or an SVG dasharray), opacity
   *   drawLabels     boolean — label meridians and parallels at the map edge
   *   labelColor, labelSize, labelPadding
   *   dms            boolean — degrees/minutes/seconds style labels
   * @returns {GeoMap}
   */
  gridlines(opts = {}) {
    // Replace any previous graticule, including the constructor's default one.
    if (this._gratEl) { this._gratEl.remove(); this._gratEl = null; }
    if (this._gridlines) this._gridlines.svgGroup.remove();

    const NS = this._NS;
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'tp-gridlines');
    // Gridlines sit under features/isolines but over the field fill.
    this._svg.appendChild(g);

    this._gridlines = { opts: { ...opts }, svgGroup: g };
    this._renderGridlines();
    return this;
  }

  _renderGridlines() {
    const gl = this._gridlines;
    if (!gl) return;
    const NS = this._NS;
    const {
      xlocs = null, ylocs = null,
      xstep = 30, ystep = 30,
      color = 'rgba(255,255,255,0.25)',
      linewidth = 0.6,
      linestyle = null,
      opacity = 1,
      drawLabels = false,
      labelColor = 'rgba(226,232,240,0.92)',
      labelSize = 10,
      labelPadding = 4,
      dms = false,
    } = gl.opts;

    gl.svgGroup.innerHTML = '';
    gl.svgGroup.setAttribute('opacity', String(opacity));

    const lons = xlocs ?? _seq(-180, 180, xstep);
    const lats = ylocs ?? _seq(-90, 90, ystep);

    // Densify each line so it curves correctly through any projection.
    const meridians = lons.map(lon => ({
      lon, coords: _seq(-90, 90, 2).map(lat => [lon, lat]),
    }));
    const parallels = lats.map(lat => ({
      lat, coords: _seq(-180, 180, 2).map(lon => [lon, lat]),
    }));

    const dash = _dashArray(linestyle);
    const draw = (coords) => {
      const el = document.createElementNS(NS, 'path');
      el.setAttribute('d', this._path({ type: 'LineString', coordinates: coords }) || '');
      el.setAttribute('fill', 'none');
      el.setAttribute('stroke', color);
      el.setAttribute('stroke-width', String(linewidth));
      if (dash) el.setAttribute('stroke-dasharray', dash);
      gl.svgGroup.appendChild(el);
      return el;
    };

    for (const m of meridians) draw(m.coords);
    for (const pl of parallels) draw(pl.coords);

    if (!drawLabels) return;

    const label = (x, y, text, anchor, baseline) => {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', String(x));
      t.setAttribute('y', String(y));
      t.setAttribute('font-size', String(labelSize));
      t.setAttribute('font-family', 'system-ui, sans-serif');
      t.setAttribute('fill', labelColor);
      t.setAttribute('text-anchor', anchor);
      t.setAttribute('dominant-baseline', baseline);
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('stroke', 'rgba(0,0,0,0.8)');
      t.setAttribute('stroke-width', '3');
      t.textContent = text;
      gl.svgGroup.appendChild(t);
    };

    // Meridian labels: bottom-most visible point of each meridian.
    for (const m of meridians) {
      const pts = m.coords.map(c => this._proj(c)).filter(p => this._inView(p));
      if (!pts.length) continue;
      const p = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
      label(p[0], Math.min(p[1] + labelPadding + labelSize, this._h - 2),
            _fmtLon(m.lon, dms), 'middle', 'hanging');
    }
    // Parallel labels: left-most visible point of each parallel.
    for (const pl of parallels) {
      const pts = pl.coords.map(c => this._proj(c)).filter(p => this._inView(p));
      if (!pts.length) continue;
      const p = pts.reduce((a, b) => (b[0] < a[0] ? b : a));
      label(Math.max(p[0] - labelPadding, 2), p[1],
            _fmtLat(pl.lat, dms), 'end', 'middle');
    }
  }

  _inView(p) {
    return p && isFinite(p[0]) && isFinite(p[1])
      && p[0] >= 0 && p[0] <= this._w && p[1] >= 0 && p[1] <= this._h;
  }

  // ── Vector / point / text overlays ────────────────────────────────────────

  /**
   * Draw a polyline (or filled polygon) through geographic coordinates.
   * Equivalent to cartopy's ax.plot(lons, lats, transform=…).
   *
   * @param {Array<[number,number]>} coords  [[lon, lat], …]
   * @param {object} opts  { color, linewidth, linestyle, opacity, fill,
   *                         geodesic, closed, marker, markerSize, zorder }
   * @returns {number} layer id
   */
  plot(coords, opts = {}) {
    return this._addGeoLayer({ kind: 'plot', coords, opts });
  }

  /**
   * Scatter points at geographic coordinates.
   * @param {number[]} lons
   * @param {number[]} lats
   * @param {object} opts  { color, size, sizes, values, cmap, vmin, vmax,
   *                         alpha, edgeColor, edgeWidth, marker }
   * @returns {number} layer id
   */
  scatter(lons, lats, opts = {}) {
    return this._addGeoLayer({ kind: 'scatter', lons, lats, opts });
  }

  /**
   * Place a text label at a geographic position.
   * @returns {number} layer id
   */
  text(lon, lat, str, opts = {}) {
    return this._addGeoLayer({ kind: 'text', lon, lat, str, opts });
  }

  /**
   * Render arbitrary GeoJSON through the current projection.
   * Equivalent to cartopy's ax.add_geometries(...).
   * @returns {number} layer id
   */
  addGeoJSON(geojson, opts = {}) {
    return this._addGeoLayer({ kind: 'geojson', geojson, opts });
  }

  /**
   * Wind barbs — standard meteorological convention
   * (half barb 5, full barb 10, pennant 50 in the units of u/v).
   * @returns {number} layer id
   */
  barbs(lons, lats, u, v, opts = {}) {
    return this._addGeoLayer({ kind: 'barbs', lons, lats, u, v, opts });
  }

  _addGeoLayer(spec) {
    const NS = this._NS;
    const g  = document.createElementNS(NS, 'g');
    const id = ++this._nextId;
    g.setAttribute('class', `tp-${spec.kind}-${id}`);
    this._svg.appendChild(g);
    const gl = { id, svgGroup: g, ...spec };
    this._geoLayers.push(gl);
    this._renderGeoLayer(gl);
    return id;
  }

  _renderGeoLayer(gl) {
    const NS = this._NS;
    const g  = gl.svgGroup;
    g.innerHTML = '';
    const o = gl.opts || {};

    if (gl.kind === 'plot') {
      let coords = gl.coords;
      if (o.closed && coords.length > 1) coords = [...coords, coords[0]];
      if (o.geodesic) coords = _densifyGeodesic(coords, o.geodesicSteps ?? 24);
      const geom = o.fill && o.fill !== 'none'
        ? { type: 'Polygon',    coordinates: [coords] }
        : { type: 'LineString', coordinates: coords };
      const el = document.createElementNS(NS, 'path');
      el.setAttribute('d', this._path(geom) || '');
      el.setAttribute('fill', o.fill || 'none');
      el.setAttribute('stroke', o.color ?? '#fbbf24');
      el.setAttribute('stroke-width', String(o.linewidth ?? 1.5));
      el.setAttribute('stroke-linejoin', 'round');
      el.setAttribute('stroke-linecap', 'round');
      if (o.opacity != null) el.setAttribute('opacity', String(o.opacity));
      const dash = _dashArray(o.linestyle);
      if (dash) el.setAttribute('stroke-dasharray', dash);
      g.appendChild(el);

      if (o.marker) {
        for (const c of gl.coords) {
          const p = this._proj(c);
          if (!this._inView(p)) continue;
          g.appendChild(_markerEl(NS, p, o.markerSize ?? 4,
            o.markerColor ?? o.color ?? '#fbbf24', o.marker));
        }
      }
      return;
    }

    if (gl.kind === 'scatter') {
      const { lons, lats } = gl;
      const n = Math.min(lons.length, lats.length);
      const colorFn = o.values && o.cmap ? resolveColormap(o.cmap) : null;
      let lo = o.vmin, hi = o.vmax;
      if (colorFn && (lo == null || hi == null)) {
        lo = Math.min(...o.values); hi = Math.max(...o.values);
      }
      const range = (hi - lo) || 1;
      for (let i = 0; i < n; i++) {
        const p = this._proj([lons[i], lats[i]]);
        if (!this._inView(p)) continue;
        const fill = colorFn
          ? `rgb(${colorFn(Math.max(0, Math.min(1, (o.values[i] - lo) / range))).join(',')})`
          : (Array.isArray(o.color) ? o.color[i] : (o.color ?? '#fbbf24'));
        const size = Array.isArray(o.sizes) ? o.sizes[i] : (o.size ?? 5);
        const el = _markerEl(NS, p, size, fill, o.marker || 'o');
        if (o.alpha != null)     el.setAttribute('opacity', String(o.alpha));
        if (o.edgeColor)         el.setAttribute('stroke', o.edgeColor);
        if (o.edgeWidth != null) el.setAttribute('stroke-width', String(o.edgeWidth));
        
        const tip = o.tooltips ? o.tooltips[i] : (o.tooltip || null);
        if (tip) {
          const titleEl = document.createElementNS(NS, 'title');
          titleEl.textContent = (typeof tip === 'object') ? JSON.stringify(tip, null, 2) : String(tip);
          el.appendChild(titleEl);
          el.style.cursor = 'pointer';
        }
        g.appendChild(el);
      }
      return;
    }

    if (gl.kind === 'text') {
      const p = this._proj([gl.lon, gl.lat]);
      if (!this._inView(p)) return;
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', String(p[0] + (o.dx ?? 0)));
      t.setAttribute('y', String(p[1] + (o.dy ?? 0)));
      t.setAttribute('font-size', String(o.fontSize ?? 12));
      t.setAttribute('font-family', o.fontFamily ?? 'system-ui, sans-serif');
      if (o.fontWeight) t.setAttribute('font-weight', String(o.fontWeight));
      t.setAttribute('fill', o.color ?? '#e2e8f0');
      t.setAttribute('text-anchor', o.anchor ?? 'middle');
      t.setAttribute('dominant-baseline', o.baseline ?? 'middle');
      if (o.outline !== false) {
        t.setAttribute('paint-order', 'stroke');
        t.setAttribute('stroke', o.outlineColor ?? 'rgba(0,0,0,0.85)');
        t.setAttribute('stroke-width', String(o.outlineWidth ?? 3));
      }
      if (o.rotation) t.setAttribute('transform', `rotate(${o.rotation} ${p[0]} ${p[1]})`);
      t.textContent = gl.str;
      g.appendChild(t);
      return;
    }

    if (gl.kind === 'geojson') {
      const el = document.createElementNS(NS, 'path');
      el.setAttribute('d', this._path(gl.geojson) || '');
      el.setAttribute('fill', o.fill ?? 'none');
      el.setAttribute('stroke', o.color ?? 'rgba(200,220,255,0.85)');
      el.setAttribute('stroke-width', String(o.linewidth ?? 1));
      if (o.opacity != null) el.setAttribute('opacity', String(o.opacity));
      const dash = _dashArray(o.linestyle);
      if (dash) el.setAttribute('stroke-dasharray', dash);
      g.appendChild(el);
      return;
    }

    if (gl.kind === 'barbs') {
      if (!gl.layer) gl.layer = new BarbLayer(gl.lons, gl.lats, gl.u, gl.v, o);
      gl.layer.render(g, pt => this._proj(pt), this._w);
    }
  }

  // ── Animation ─────────────────────────────────────────────────────────────

  /**
   * Animate through an array of field frames.  Same API as GeoSphere.animate().
   *
   * frames: array of { lons, lats, field } objects
   *         OR compact format { lons, lats, frames: [{ field, coord_value }] }
   *         (compact is what pyterraplot.binary.pack_frames() / frames_compact() produces)
   *
   * options.type:         'pcolormesh' | 'contourf'  (default 'pcolormesh')
   * options.interval:     ms between frames  (default 600)
   * options.loop:         loop back to start (default true)
   * options.layerOptions: passed to pcolormesh / contourf
   * options.onFrame:      callback(frameIndex, frameData)
   *
   * Returns { play(), pause(), stop(), seek(i), frame }
   */
  animate(frames, options = {}) {
    const {
      type         = 'pcolormesh',
      interval     = 600,
      loop         = true,
      layerOptions = {},
      onFrame      = null,
    } = options;

    let frameList, sharedLons, sharedLats;
    if (!Array.isArray(frames) && frames.frames) {
      sharedLons = frames.lons;
      sharedLats = frames.lats;
      frameList  = frames.frames;
    } else {
      frameList = frames;
    }

    let idx     = 0;
    let running = false;
    let timerId = null;

    const show = (i) => {
      const f    = frameList[i];
      const lons = sharedLons ?? f.lons;
      const lats = sharedLats ?? f.lats;
      this.clear(type);
      this[type](lons, lats, f.field, layerOptions);
      onFrame?.(i, f);
    };

    const tick = () => {
      show(idx);
      idx = (idx + 1) % frameList.length;
      if (!loop && idx === 0) pause();
    };

    const play = () => {
      if (running) return;
      running = true;
      tick();
      timerId = setInterval(tick, interval);
    };

    const pause = () => {
      running = false;
      clearInterval(timerId);
    };

    const stop = () => {
      pause();
      idx = 0;
      this.clear(type);
    };

    const seek = (i) => {
      idx = Math.max(0, Math.min(frameList.length - 1, i));
      show(idx);
    };

    play();
    const handle = { play, pause, stop, seek, get frame() { return idx; } };
    this._activeAnims.push(handle);
    return handle;
  }

  // ── Layer management ──────────────────────────────────────────────────────

  clear(idOrType) {
    if (typeof idOrType === 'number') {
      const idx = this._layers.findIndex(l => l.id === idOrType);
      if (idx >= 0) { this._drop(this._layers[idx]); this._layers.splice(idx, 1); }
    } else {
      this._layers = this._layers.filter(l => {
        if (l.type === idOrType) { this._drop(l); return false; }
        return true;
      });
    }
    if (!this._layers.some(l => l.type === 'pcolormesh' || l.type === 'contourf')) {
      this._ctx.clearRect(0, 0, this._w, this._h);
      this._fieldData = null;
    }
  }

  clearAll() {
    this._ctx.clearRect(0, 0, this._w, this._h);
    this._layers.forEach(l => l.svgGroup?.remove());
    this._layers = [];
    this._geoLayers.forEach(gl => gl.svgGroup?.remove());
    this._geoLayers = [];
    this._fieldData = null;
  }

  /**
   * Add a text title to the map.
   * @param {string} text
   * @param {object} opts  { x, y, color, fontSize, anchor }
   */
  title(text, opts = {}) {
    const {
      x       = this._w / 2,
      y       = 18,
      color   = 'rgba(226,232,240,0.92)',
      fontSize = 14,
      anchor  = 'middle',
    } = opts;
    const NS = this._NS;
    if (!this._titleEl) {
      this._titleEl = document.createElementNS(NS, 'text');
      this._titleEl.setAttribute('class', 'tp-title');
      this._titleEl.setAttribute('font-family', 'system-ui, sans-serif');
      this._svg.appendChild(this._titleEl);
    }
    this._titleEl.setAttribute('x', x);
    this._titleEl.setAttribute('y', y);
    this._titleEl.setAttribute('fill', color);
    this._titleEl.setAttribute('font-size', fontSize);
    this._titleEl.setAttribute('text-anchor', anchor);
    this._titleEl.textContent = text;
    return this;
  }

  /**
   * Tear down: stop animations, remove DOM, disconnect observers.
   */
  dispose() {
    this._activeAnims.forEach(a => a.pause?.());
    this._activeAnims = [];
    this._resizeObs?.disconnect();
    this._clickHandlers = [];
    this._layers.forEach(l => l.svgGroup?.remove());
    this._layers = [];
    this._featureGroups.forEach(fg => fg.svgGroup.remove());
    this._featureGroups = [];
    this._markers.forEach(m => m.svgEl.remove());
    this._markers = [];
    this._geoLayers.forEach(gl => gl.svgGroup?.remove());
    this._geoLayers = [];
    this._gridlines?.svgGroup.remove();
    this._gridlines = null;
    this._svg.remove();
    this._sphereSvg.remove();
    this._canvas.remove();
    this._tip?.remove();
  }

  _handleResize() {
    const rect = this._el.getBoundingClientRect();
    const w = Math.round(rect.width || this._w);
    const h = Math.round(rect.height || this._h);
    if (w === this._w && h === this._h) return;
    if (w < 10 || h < 10) return;

    this._w = w; this._h = h;
    this._canvas.width  = w;
    this._canvas.height = h;
    this._svg.setAttribute('width',  w);
    this._svg.setAttribute('height', h);
    this._sphereSvg.setAttribute('width',  w);
    this._sphereSvg.setAttribute('height', h);

    // Refit projection to new size, preserving regional extent if set.
    const rot = this._proj.rotate ? this._proj.rotate() : null;
    if (this._extent) {
      const [lon0, lon1, lat0, lat1] = this._extent;
      const pad = Math.min(w, h) * 0.04;
      this._proj.fitExtent(
        [[pad, pad], [w - pad, h - pad]],
        { type: 'Feature', geometry: { type: 'Polygon',
          coordinates: [[[lon0, lat0], [lon0, lat1], [lon1, lat1], [lon1, lat0], [lon0, lat0]]] } },
      );
    } else {
      this._proj.fitSize([w, h], { type: 'Sphere' });
      if (rot && this._proj.rotate) this._proj.rotate(rot);
    }
    this._path = geoPath().projection(this._proj);

    this._redrawAll();
    if (this._titleEl) this._titleEl.setAttribute('x', w / 2);
  }

  /**
   * Refit the projection to a geographic bounding box.
   * Equivalent to cartopy ax.set_extent([lon0, lon1, lat0, lat1]).
   * Triggers a full re-render of all field layers.
   * @param {[number, number, number, number]} extent  [lon0, lon1, lat0, lat1]
   */
  /**
   * Refit the projection to a geographic bounding box and re-render all layers.
   * Equivalent to cartopy ax.set_extent([lon0, lon1, lat0, lat1]).
   * @param {[number, number, number, number]} extent  [lon0, lon1, lat0, lat1]
   */
  setExtent([lon0, lon1, lat0, lat1]) {
    this._extent = [lon0, lon1, lat0, lat1];
    const pad = Math.min(this._w, this._h) * 0.04;
    this._proj.fitExtent(
      [[pad, pad], [this._w - pad, this._h - pad]],
      {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [[[lon0, lat0], [lon0, lat1], [lon1, lat1], [lon1, lat0], [lon0, lat0]]],
        },
      },
    );
    this._path = geoPath().projection(this._proj);
    this._redrawAll();
    return this;
  }

  /**
   * Load an equirectangular Earth image as the canvas background beneath
   * field layers. Equivalent to cartopy's stock_img() / shaded relief.
   * @param {string} url  image URL (expected 2:1 equirectangular)
   */
  addBackgroundImage(url) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width  = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      this._bgImageData = ctx.getImageData(0, 0, img.width, img.height);
      this._redrawAll();
    };
    img.src = url;
    return this;
  }

  /**
   * Paint only the background image through the projection (no field layers).
   * Used when no pcolormesh/contourf layer exists yet.
   */
  _drawBackgroundOnly() {
    if (!this._bgImageData) return;
    const rW = Math.min(this._w, RASTER_CAP);
    const rH = Math.round(rW * (this._h / this._w));
    const scaleX = this._w / rW;
    const scaleY = this._h / rH;

    const rCanvas = document.createElement('canvas');
    rCanvas.width  = rW;
    rCanvas.height = rH;
    const rCtx = rCanvas.getContext('2d');
    const img  = rCtx.createImageData(rW, rH);
    const buf  = img.data;

    const bgW = this._bgImageData.width;
    const bgH = this._bgImageData.height;
    const bgBuf = this._bgImageData.data;

    for (let ry = 0; ry < rH; ry++) {
      for (let rx = 0; rx < rW; rx++) {
        const px = (rx + 0.5) * scaleX, py = (ry + 0.5) * scaleY;
        if (this._projName && this._projName.toLowerCase().includes('orthographic')) {
          const [tx, ty] = this._proj.translate();
          const sc = this._proj.scale();
          const dx = px - tx, dy = py - ty;
          if (dx * dx + dy * dy > sc * sc) continue;
        }
        const coord = this._proj.invert([px, py]);
        if (!coord) continue;
        const [lon, lat] = coord;
        if (!isFinite(lon) || !isFinite(lat)) continue;
        const projected = this._proj([lon, lat]);
        if (projected && (Math.abs(projected[0] - px) > 1.0 || Math.abs(projected[1] - py) > 1.0)) continue;

        const imgX = Math.round(((lon + 180) / 360) * (bgW - 1));
        const imgY = Math.round(((90 - lat) / 180) * (bgH - 1));
        if (imgX >= 0 && imgX < bgW && imgY >= 0 && imgY < bgH) {
          const srcIdx = (imgY * bgW + imgX) * 4;
          const dstIdx = (ry * rW + rx) * 4;
          buf[dstIdx]     = bgBuf[srcIdx];
          buf[dstIdx + 1] = bgBuf[srcIdx + 1];
          buf[dstIdx + 2] = bgBuf[srcIdx + 2];
          buf[dstIdx + 3] = 255;
        }
      }
    }

    rCtx.putImageData(img, 0, 0);
    this._ctx.clearRect(0, 0, this._w, this._h);
    this._ctx.drawImage(rCanvas, 0, 0, this._w, this._h);
  }

  _redrawAll() {
    this._path = geoPath().projection(this._proj);

    // 1. Update static SVG elements
    this._sphereEl.setAttribute('d', this._path({ type: 'Sphere' }));
    if (this._gratEl) this._gratEl.setAttribute('d', this._path(geoGraticule()()));

    // 2. Rasterize pcolormesh layers onto canvas
    this._ctx.clearRect(0, 0, this._w, this._h);
    if (this._bgImageData && this._layers.length === 0) {
      this._drawBackgroundOnly();
    }
    for (const layer of this._layers) {
      if (layer.type === 'pcolormesh') {
        const { lons, lats, field, opts } = layer;
        const pd = _prepField(lons, lats, field, opts.vmin ?? null, opts.vmax ?? null);
        this._rasterize(pd, lons, lats,
          resolveColormap(opts.cmap ?? 'viridis'), opts.alpha ?? 0.85, null);
        this._storeField(lons, lats, pd, opts);  // keep tooltip data fresh
      } else if (layer.type === 'contourf') {
        const { lons, lats, field, opts } = layer;
        const pd = _prepField(lons, lats, field, opts.vmin ?? null, opts.vmax ?? null);
        this._rasterize(pd, lons, lats,
          resolveColormap(opts.cmap ?? 'viridis'), opts.alpha ?? 0.85, opts.levels ?? 12);
        this._storeField(lons, lats, pd, opts);
      }
    }

    // 3. Re-render contour isoline SVG paths through updated projection
    for (const layer of this._layers) {
      if (layer.type === 'contour' && layer.svgGroup) {
        layer.svgGroup.remove();
        const g = this._renderContourSvg(layer.lons, layer.lats, layer.field, layer.opts);
        layer.svgGroup = g;
        this._svg.appendChild(g);
      }
    }

    // 4. Re-render cached GeoJSON features
    for (const fg of this._featureGroups) {
      if (fg.geojson) this._renderFeature(fg);
    }

    // 5. Re-render quiver layers through the new projection
    for (const layer of this._layers) {
      if (layer.type === 'quiver' && layer.qLayer && layer.svgGroup) {
        layer.qLayer.render(layer.svgGroup, p => this._proj(p), this._w);
      }
    }

    // 6. Re-render markers
    for (const m of this._markers) this._renderMarker(m);

    // 7. Re-render gridlines and plot/scatter/text/geojson/barb overlays
    this._renderGridlines();
    for (const gl of this._geoLayers) this._renderGeoLayer(gl);
  }

  // Field-fill groups (contourf) go beneath geographic features so
  // coastlines stay visible over the fill; line groups stay on top.
  _insertFieldGroup(g) {
    const firstFeature = this._featureGroups
      .find(fg => fg.svgGroup?.parentNode === this._svg)?.svgGroup;
    if (firstFeature) this._svg.insertBefore(g, firstFeature);
    else this._svg.appendChild(g);
  }

  // Renders contourf bands as an SVG <g>: polygons from the shared contour
  // generator, painted band-0 base → ascending ≥-threshold regions (even-odd
  // keeps holes), with a mask knocking out NaN cells. Band edges are by
  // construction the same rings _renderContourSvg strokes as isolines.
  _renderContourfSvg(lons, lats, field, opts) {
    const {
      cmap = 'viridis', alpha = 0.85, levels = 12,
      vmin = null, vmax = null, smoothFactor = 4, chaikin = 2,
    } = opts;
    const colorFn = resolveColormap(cmap);
    const geom = computeContourGeometry(lons, lats, field, {
      levels, vmin, vmax, smoothFactor, chaikin,
    });
    const { rings, thresholds, nanMask, nlon, nlat, cyclic, toLonLat } = geom;
    const bands = thresholds.length + 1;

    const NS = this._NS;
    const g = document.createElementNS(NS, 'g');

    // Screen-distance threshold that marks a ring jump as a projection seam
    // crossing (antimeridian wrap) — subpaths are split there.
    const splitDist = Math.max(100, this._w * 0.25);

    // Build an SVG path `d` from a lonlat ring, closing subpaths split at
    // projection seams or failed projections.
    const ringPath = (ring) => {
      let d = '', started = false;
      let lastPt = null;
      for (let m = 0; m < ring.length; m++) {
        const [lon, lat] = toLonLat(ring[m][0], ring[m][1]);
        const p = this._proj([lon, lat]);
        if (!p || !isFinite(p[0]) || !isFinite(p[1])) { started = false; lastPt = null; continue; }
        if (started && lastPt) {
          const dx = p[0] - lastPt[0], dy = p[1] - lastPt[1];
          if (dx * dx + dy * dy > splitDist * splitDist) { d += 'Z'; started = false; }
        }
        if (!started) { d += `M${p[0].toFixed(2)},${p[1].toFixed(2)}`; started = true; }
        else          d += `L${p[0].toFixed(2)},${p[1].toFixed(2)}`;
        lastPt = p;
      }
      if (started) d += 'Z';
      return d;
    };

    // 1. band-0 base: the data bbox. A polygon that lies exactly on the
    // antimeridian degenerates under d3's cut (two zero-area edge rings), so
    // a global grid uses the Sphere outline instead; regional grids use the
    // bbox polygon. d3-geo reads winding: exterior rings must be CLOCKWISE
    // (opposite of RFC 7946) — counter-clockwise renders as the complement.
    const lonMin = Math.min(lons[0], lons[lons.length - 1]);
    const lonMax = Math.max(lons[0], lons[lons.length - 1]);
    const latMin = Math.min(lats[0], lats[lats.length - 1]);
    const latMax = Math.max(lats[0], lats[lats.length - 1]);
    const global = cyclic || ((lonMax - lonMin) >= 359.5 && (latMax - latMin) >= 179);
    const baseGeo = global
      ? { type: 'Sphere' }
      : { type: 'Polygon', coordinates: [[
          [lonMin, latMax], [lonMax, latMax], [lonMax, latMin], [lonMin, latMin], [lonMin, latMax],
        ]] };
    const base = document.createElementNS(NS, 'path');
    base.setAttribute('d', this._path(baseGeo));
    base.setAttribute('fill', `rgb(${colorFn(0).join(',')})`);
    g.appendChild(base);

    // 2. ascending ≥-threshold regions
    rings.forEach((c, k) => {
      const mpCoords = (c.multiPolygons || [c.polygons]).map(poly => {
        return poly.map(ring => {
          const pts = [];
          for (let m = 0; m < ring.length; m++) {
            const [lon, lat] = toLonLat(ring[m][0], ring[m][1]);
            pts.push([lon, lat]);
          }
          if (pts.length >= 3) {
            if (pts[0][0] !== pts[pts.length - 1][0] || pts[0][1] !== pts[pts.length - 1][1]) {
              pts.push([pts[0][0], pts[0][1]]);
            }
          }
          return pts;
        }).filter(r => r.length >= 4);
      }).filter(p => p.length > 0);

      if (mpCoords.length === 0) return;

      for (const poly of mpCoords) {
        if (poly.length > 0 && geoArea({ type: 'Polygon', coordinates: [poly[0]] }) > 2 * Math.PI) {
          poly[0].reverse();
        }
      }

      const d = this._path({ type: 'MultiPolygon', coordinates: mpCoords });
      if (!d) return;

      const el = document.createElementNS(NS, 'path');
      el.setAttribute('d', d);
      el.setAttribute('fill', `rgb(${colorFn((k + 1) / bands).join(',')})`);
      g.appendChild(el);
    });

    g.setAttribute('opacity', String(Math.max(0, Math.min(1, alpha))));

    // 3. NaN knockout via mask (black cells punch transparent holes)
    let hasNan = false;
    for (let k = 0; k < nanMask.length; k++) if (nanMask[k]) { hasNan = true; break; }
    if (hasNan) {
      const defs = document.createElementNS(NS, 'defs');
      const mask = document.createElementNS(NS, 'mask');
      const maskId = `tp-nan-${++this._nextId}`;
      mask.setAttribute('id', maskId);
      const white = document.createElementNS(NS, 'path');
      white.setAttribute('d', this._path(baseGeo));
      white.setAttribute('fill', '#fff');
      mask.appendChild(white);
      const gx = i => i * (geom.wNlon - 1) / (nlon - 1);
      const gy = j => j * (geom.wNlat - 1) / (nlat - 1);
      for (let j = 0; j < nlat - 1; j++) {
        for (let i = 0; i < nlon - 1; i++) {
          if (!nanMask[j * nlon + i]) continue;
          const [a, b] = toLonLat(gx(i),     gy(j));
          const [c, d] = toLonLat(gx(i + 1), gy(j + 1));
          const cell = document.createElementNS(NS, 'path');
          cell.setAttribute('d', this._path({ type: 'Polygon', coordinates: [[
            [a, b], [c, b], [c, d], [a, d], [a, b],
          ]] }));
          cell.setAttribute('fill', '#000');
          mask.appendChild(cell);
        }
      }
      defs.appendChild(mask);
      g.appendChild(defs);
      g.setAttribute('mask', `url(#${maskId})`);
    }

    return g;
  }

  // Renders contour isolines as an SVG <g>; shared by contour() and _redrawAll()
  // so the interactive and reprojected paths can never drift apart. Geometry
  // comes from the shared contour generator — identical rings to contourf.
  _renderContourSvg(lons, lats, field, opts) {
    const {
      levels = 8, cmap = null, color = 'rgba(255,255,255,0.75)',
      alpha = 0.9, vmin = null, vmax = null,
      linewidth = 1.2, smoothFactor = 4, chaikin = 2,
    } = opts;
    const geom = computeContourGeometry(lons, lats, field, {
      levels, vmin, vmax, smoothFactor, chaikin,
    });
    const { rawRings, minV, range, cyclic, toLonLat } = geom;
    const colorFn = cmap ? resolveColormap(cmap) : null;
    const NS = this._NS;
    const g  = document.createElementNS(NS, 'g');
    g.setAttribute('opacity', String(alpha));

    // Screen-distance threshold that marks a ring jump as a projection seam
    // crossing (antimeridian wrap) rather than a genuine isoline step.
    const splitDist = Math.max(100, this._w * 0.25);

    for (const c of rawRings) {
      const t = Math.max(0, Math.min(1, (c.value - minV) / range));
      const stroke = colorFn ? `rgb(${colorFn(t).join(',')})` : color;

      for (const ring of c.polygons) {
        // Split RAW rings at grid-border closings first — smoothing later
        // would shift those artifacts inward where no border test catches
        // them (they drew as vertical seam lines on cyclic grids).
        for (const run of splitRingAtBorders(ring, geom.wNlon, geom.wNlat, cyclic)) {
          // Further split where the projection jumps (wrap/behind-globe)
          const segments = [];
          let currentSegment = [toLonLat(run[0][0], run[0][1])];
          for (let m = 0; m < run.length - 1; m++) {
            const p1 = toLonLat(run[m][0], run[m][1]);
            const p2 = toLonLat(run[m + 1][0], run[m + 1][1]);
            const proj1 = this._proj(p1);
            const proj2 = this._proj(p2);
            let split = false;
            if (proj1 && proj2 &&
                isFinite(proj1[0]) && isFinite(proj1[1]) &&
                isFinite(proj2[0]) && isFinite(proj2[1])) {
              const dx = proj1[0] - proj2[0];
              const dy = proj1[1] - proj2[1];
              if (dx * dx + dy * dy > splitDist * splitDist) split = true;
            } else {
              split = true;
            }
            if (split) {
              segments.push(currentSegment);
              currentSegment = [p2];
            } else {
              currentSegment.push(p2);
            }
          }
          if (currentSegment.length > 0) segments.push(currentSegment);

          for (const seg of segments) {
            if (seg.length < 2) continue;
            const smoothed = chaikin > 0
              ? chaikinSmooth(seg, chaikin).map(([lon, lat]) => [lon, lat])
              : seg;
            const svgEl = document.createElementNS(NS, 'path');
            svgEl.setAttribute('d', this._path({ type: 'LineString', coordinates: smoothed }));
            svgEl.setAttribute('fill', 'none');
            svgEl.setAttribute('stroke', stroke);
            svgEl.setAttribute('stroke-width', String(linewidth));
            g.appendChild(svgEl);
          }
        }
      }
    }
    return g;
  }

  // ── Internals ─────────────────────────────────────────────────────────────

  /**
   * Rasterise a field to the canvas by inverting the projection pixel-by-pixel.
   * Uses an offscreen canvas at RASTER_CAP resolution, then upscales — so
   * rasterisation cost is bounded regardless of display size.
   */
  _rasterize(pd, lons, lats, colorFn, alpha, levels) {
    const { get, nlon, nlat, minV, maxV } = pd;
    const range = maxV - minV || 1;
    const alphaInt = Math.round(Math.max(0, Math.min(1, alpha)) * 255);

    const rW = Math.min(this._w, RASTER_CAP);
    const rH = Math.round(rW * (this._h / this._w));
    const scaleX = this._w / rW;
    const scaleY = this._h / rH;

    const rCanvas = document.createElement('canvas');
    rCanvas.width  = rW;
    rCanvas.height = rH;
    const rCtx = rCanvas.getContext('2d');
    const img  = rCtx.createImageData(rW, rH);
    const buf  = img.data;

    for (let ry = 0; ry < rH; ry++) {
      for (let rx = 0; rx < rW; rx++) {
        // Map raster pixel centre → display coordinate → geographic [lon, lat]
        const px = (rx + 0.5) * scaleX, py = (ry + 0.5) * scaleY;

        // Orthographic: clip pixels outside the projection disc (kills radial streaks)
        if (this._projName && this._projName.toLowerCase().includes('orthographic')) {
          const [tx, ty] = this._proj.translate();
          const sc = this._proj.scale();
          const dx = px - tx, dy = py - ty;
          if (dx * dx + dy * dy > sc * sc) continue;
        }

        const coord = this._proj.invert([px, py]);
        if (!coord) continue;
        const [lon, lat] = coord;
        if (!isFinite(lon) || !isFinite(lat)) continue;

        // Round-trip check: reject pixels whose inverse projection doesn't land
        // back on themselves — stops repeated/wrapped maps beyond boundaries.
        const projected = this._proj([lon, lat]);
        if (projected &&
            (Math.abs(projected[0] - px) > 1.0 || Math.abs(projected[1] - py) > 1.0)) continue;

        // Background sample (if a photographic background is loaded)
        const bgW = this._bgImageData ? this._bgImageData.width : 0;
        const bgH = this._bgImageData ? this._bgImageData.height : 0;
        const bgBuf = this._bgImageData ? this._bgImageData.data : null;
        let bgR = 15, bgG = 23, bgB = 42;
        if (bgBuf) {
          const imgX = Math.round(((lon + 180) / 360) * (bgW - 1));
          const imgY = Math.round(((90 - lat) / 180) * (bgH - 1));
          if (imgX >= 0 && imgX < bgW && imgY >= 0 && imgY < bgH) {
            const srcIdx = (imgY * bgW + imgX) * 4;
            bgR = bgBuf[srcIdx];
            bgG = bgBuf[srcIdx + 1];
            bgB = bgBuf[srcIdx + 2];
          }
        }

        const idx = (ry * rW + rx) * 4;
        const val = _sample(lon, lat, lons, lats, get, nlon, nlat);
        if (isNaN(val)) {
          // Outside the data grid: fall back to the background image (or transparent)
          buf[idx]     = bgR;
          buf[idx + 1] = bgG;
          buf[idx + 2] = bgB;
          buf[idx + 3] = bgBuf ? 255 : 0;
          continue;
        }

        let t = (val - minV) / range;
        if (levels != null && levels > 1) t = Math.floor(t * levels) / levels;
        const [r, g, b] = colorFn(Math.max(0, Math.min(1, t)));

        // Composite the field over the background at the field alpha
        const alphaF = alphaInt / 255.0;
        buf[idx]     = Math.round(r * alphaF + bgR * (1 - alphaF));
        buf[idx + 1] = Math.round(g * alphaF + bgG * (1 - alphaF));
        buf[idx + 2] = Math.round(b * alphaF + bgB * (1 - alphaF));
        buf[idx + 3] = bgBuf ? 255 : alphaInt;
      }
    }

    rCtx.putImageData(img, 0, 0);
    this._ctx.clearRect(0, 0, this._w, this._h);
    this._ctx.drawImage(rCanvas, 0, 0, this._w, this._h);
  }

  _storeField(lons, lats, pd, opts) {
    this._fieldData = {
      lons, lats,
      get: pd.get, nlon: pd.nlon, nlat: pd.nlat,
      minV: pd.minV, maxV: pd.maxV,
      name:  opts.name  ?? null,
      units: opts.units ?? null,
    };
  }

  _drop(layer) {
    layer.svgGroup?.remove();
  }

  _onMove(e) {
    if (!this._tip || !this._fieldData) return;
    const rect = this._canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    // Orthographic: suppress tooltips outside the projection disc
    if (this._projName && this._projName.toLowerCase().includes('orthographic')) {
      const [tx, ty] = this._proj.translate();
      const sc = this._proj.scale();
      const dx = px - tx, dy = py - ty;
      if (dx * dx + dy * dy > sc * sc) {
        this._tip.style.display = 'none';
        return;
      }
    }

    const coord = this._proj.invert([px, py]);
    if (!coord) { this._tip.style.display = 'none'; return; }
    const [lon, lat] = coord;
    if (!isFinite(lon) || !isFinite(lat)) { this._tip.style.display = 'none'; return; }

    // Round-trip check — no tooltips from wrapped/repeated copies of the map
    const projected = this._proj([lon, lat]);
    if (projected &&
        (Math.abs(projected[0] - px) > 1.0 || Math.abs(projected[1] - py) > 1.0)) {
      this._tip.style.display = 'none';
      return;
    }

    const fd = this._fieldData;
    const val = _sample(lon, lat, fd.lons, fd.lats, fd.get, fd.nlon, fd.nlat);
    if (isNaN(val)) { this._tip.style.display = 'none'; return; }

    const dec = (Math.abs(fd.maxV - fd.minV) < 2) ? 3 : 2;
    const valStr = val.toFixed(dec) + (fd.units ? ` ${fd.units}` : '');
    const line1  = fd.name ? `${fd.name}: ${valStr}` : valStr;
    this._tip.textContent = `${line1}\nLat ${lat.toFixed(2)}°  Lon ${lon.toFixed(2)}°`;
    this._tip.style.display = 'block';

    let tx = px + 14, ty = py - 8;
    const tw = this._tip.offsetWidth, th = this._tip.offsetHeight;
    if (tx + tw > this._w) tx = px - tw - 8;
    if (ty + th > this._h) ty = py - th;
    if (ty < 0) ty = 4;
    this._tip.style.left = `${tx}px`;
    this._tip.style.top  = `${ty}px`;
  }
}

// ── Module-private helpers ─────────────────────────────────────────────────

/**
 * Bilinear field lookup at geographic (lon, lat).
 * field[j][i] is at (lats[j], lons[i]) — ascending or descending lats both work.
 */
function _sample(lon, lat, lons, lats, get, nlon, nlat) {
  const dlon = (lons[nlon - 1] - lons[0]) / (nlon - 1);
  const cyclic = nlon > 3 && Math.abs(dlon) > 1e-9 &&
    (lons[0] + 360 - lons[nlon - 1]) <= Math.abs(dlon) * 1.5 + 1e-6;

  let gi;
  if (cyclic) {
    let diff = (lon - lons[0]) % 360;
    if (diff < 0) diff += 360;
    gi = diff / dlon;
  } else {
    const lonFrac = (lon - lons[0]) / (lons[nlon - 1] - lons[0]);
    if (lonFrac < -1e-6 || lonFrac > 1 + 1e-6) return NaN;
    gi = Math.max(0, Math.min(nlon - 1, lonFrac * (nlon - 1)));
  }

  const latFrac = (lat - lats[0]) / (lats[nlat - 1] - lats[0]);
  if (latFrac < -1e-6 || latFrac > 1 + 1e-6) return NaN;
  const gj = Math.max(0, Math.min(nlat - 1, latFrac * (nlat - 1)));

  let i0 = Math.floor(gi);
  let i1 = i0 + 1;
  const fi = gi - i0;

  if (cyclic) {
    i0 = ((i0 % nlon) + nlon) % nlon;
    i1 = ((i1 % nlon) + nlon) % nlon;
  } else {
    i0 = Math.max(0, Math.min(nlon - 1, i0));
    i1 = Math.max(0, Math.min(nlon - 1, i1));
  }

  const j0 = Math.max(0, Math.min(nlat - 1, Math.floor(gj)));
  const j1 = Math.min(j0 + 1, nlat - 1);
  const fj = gj - j0;

  const v00 = get(j0, i0), v01 = get(j0, i1);
  const v10 = get(j1, i0), v11 = get(j1, i1);
  if (isNaN(v00) || isNaN(v01) || isNaN(v10) || isNaN(v11)) return NaN;
  return v00*(1-fi)*(1-fj) + v01*fi*(1-fj) + v10*(1-fi)*fj + v11*fi*fj;
}

function _prepField(lons, lats, field, vmin, vmax) {
  const nlon = lons.length, nlat = lats.length;
  const isFlat = !Array.isArray(field[0]) &&
    !(field[0] instanceof Float32Array) && !(field[0] instanceof Float64Array);
  const get = isFlat
    ? (j, i) => field[j * nlon + i]
    : (j, i) => field[j][i];

  let minV = vmin, maxV = vmax;
  if (minV == null || maxV == null) {
    minV = Infinity; maxV = -Infinity;
    for (let j = 0; j < nlat; j++)
      for (let i = 0; i < nlon; i++) {
        const v = get(j, i);
        if (!isNaN(v)) { if (v < minV) minV = v; if (v > maxV) maxV = v; }
      }
  }
  return { get, nlon, nlat, minV: minV ?? 0, maxV: maxV ?? 1 };
}


// ── Helpers for gridlines / plot / scatter / text overlays ─────────────────

/** Inclusive numeric range: _seq(-180, 180, 30) → [-180, -150, …, 180]. */
function _seq(start, stop, step) {
  const out = [];
  const n = Math.floor((stop - start) / step + 1e-9);
  for (let i = 0; i <= n; i++) out.push(start + i * step);
  if (out[out.length - 1] < stop - 1e-9) out.push(stop);
  return out;
}

/** matplotlib linestyle → SVG stroke-dasharray. Passes explicit dasharrays through. */
function _dashArray(style) {
  if (!style || style === '-' || style === 'solid') return null;
  const named = {
    '--': '6,4', 'dashed': '6,4',
    ':':  '1,3', 'dotted': '1,3',
    '-.': '6,3,1,3', 'dashdot': '6,3,1,3',
  };
  return named[style] ?? style;
}

function _fmtLon(lon, dms) {
  let x = ((lon + 180) % 360 + 360) % 360 - 180;
  if (Math.abs(x) < 1e-9 || Math.abs(Math.abs(x) - 180) < 1e-9) return `${_deg(Math.abs(x), dms)}`;
  return `${_deg(Math.abs(x), dms)}${x > 0 ? 'E' : 'W'}`;
}

function _fmtLat(lat, dms) {
  if (Math.abs(lat) < 1e-9) return `${_deg(0, dms)}`;
  return `${_deg(Math.abs(lat), dms)}${lat > 0 ? 'N' : 'S'}`;
}

function _deg(v, dms) {
  if (!dms) return `${Math.round(v * 100) / 100}°`;
  const d = Math.floor(v);
  const mFloat = (v - d) * 60;
  const m = Math.floor(mFloat);
  const sec = Math.round((mFloat - m) * 60);
  if (sec === 0 && m === 0) return `${d}°`;
  if (sec === 0) return `${d}°${m}′`;
  return `${d}°${m}′${sec}″`;
}

/** Great-circle densification between consecutive vertices (cartopy Geodetic transform). */
function _densifyGeodesic(coords, steps) {
  if (coords.length < 2) return coords;
  const out = [coords[0]];
  for (let i = 1; i < coords.length; i++) {
    const interp = geoInterpolate(coords[i - 1], coords[i]);
    // Scale the sample count with arc length so short hops stay cheap.
    const frac = geoDistance(coords[i - 1], coords[i]) / Math.PI;
    const n = Math.max(2, Math.ceil(steps * frac));
    for (let k = 1; k <= n; k++) out.push(interp(k / n));
  }
  return out;
}

/** Build an SVG element for a matplotlib-style marker code at a pixel position. */
function _markerEl(NS, p, size, fill, marker) {
  const [x, y] = p;
  if (marker === 's') {
    const el = document.createElementNS(NS, 'rect');
    el.setAttribute('x', String(x - size)); el.setAttribute('y', String(y - size));
    el.setAttribute('width', String(size * 2)); el.setAttribute('height', String(size * 2));
    el.setAttribute('fill', fill);
    return el;
  }
  if (marker === '^' || marker === 'v') {
    const s = marker === '^' ? -1 : 1;
    const el = document.createElementNS(NS, 'polygon');
    el.setAttribute('points',
      `${x},${y + s * size} ${x - size},${y - s * size} ${x + size},${y - s * size}`);
    el.setAttribute('fill', fill);
    return el;
  }
  if (marker === '*') {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? size : size * 0.42;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push(`${x + r * Math.cos(a)},${y + r * Math.sin(a)}`);
    }
    const el = document.createElementNS(NS, 'polygon');
    el.setAttribute('points', pts.join(' '));
    el.setAttribute('fill', fill);
    return el;
  }
  if (marker === 'x' || marker === '+') {
    const el = document.createElementNS(NS, 'path');
    const d = marker === 'x'
      ? `M${x - size},${y - size}L${x + size},${y + size}M${x + size},${y - size}L${x - size},${y + size}`
      : `M${x - size},${y}L${x + size},${y}M${x},${y - size}L${x},${y + size}`;
    el.setAttribute('d', d);
    el.setAttribute('stroke', fill);
    el.setAttribute('stroke-width', '2');
    el.setAttribute('fill', 'none');
    return el;
  }
  const el = document.createElementNS(NS, 'circle');   // 'o' and anything else
  el.setAttribute('cx', String(x)); el.setAttribute('cy', String(y));
  el.setAttribute('r', String(size));
  el.setAttribute('fill', fill);
  return el;
}
