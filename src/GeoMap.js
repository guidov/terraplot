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
  geoGnomonic, geoPath, geoGraticule, geoDistance, geoInterpolate,
} from 'd3-geo';
import {
  geoRobinson, geoMollweide, geoMiller, geoSinusoidal, geoNaturalEarth2,
  geoEckert1, geoEckert2, geoEckert3, geoEckert4, geoEckert5, geoEckert6,
  geoAitoff, geoHammer, geoWinkel3, geoBonne, geoPolyconic, geoLagrange,
  geoCylindricalEqualArea, geoVanDerGrinten, geoTimes, geoSatellite,
  geoInterruptedHomolosine, geoInterruptedMollweide, geoInterruptedSinusoidal,
  geoInterruptedBoggs, geoInterruptedSinuMollweide,
} from 'd3-geo-projection';
import { resolveColormap, colormapLut } from './colormaps.js';
import { computeContourGeometry, isolineRuns, chaikinSmooth } from './contourGeom.js';
import { AREAL_FEATURES, FEATURE_FILLS, featureUrl } from './features.js';
import { QuiverLayer, BarbLayer } from './QuiverLayer.js';
import { gridSampler, resolveRange } from './grid.js';
import { makeNorm, levelThresholds, bandColor, bandIndex } from './norm.js';
import { createAnimation, normalizeFrames } from './animation.js';
import { formatLat, formatLon, formatTick } from './format.js';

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
  'conicequalarea', 'albersequalarea', 'albers',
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
  const ctor = PROJ_REGISTRY[normalizeProjName(name)];
  if (!ctor) {
    throw new Error(`terraplot: unknown projection "${name}". Known: ${PROJECTION_NAMES.join(', ')}`);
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
    if (!this._el) throw new Error('GeoMap: container element not found');
    const projectionCtor = resolveProjection(options.projection);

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
    this._gratEl         = null;
    this._extent         = extent || null;
    this._projKey        = normalizeProjName(projection);
    this._projParams     = { parallels, clipAngle, distance, tilt, precision };
    this._bgImageData    = null;
    this._gridlines      = null;   // { opts, svgGroup, labelGroup }
    this._geoLayers      = [];     // plot/scatter/text/geojson/barbs overlays
    this._animations     = [];
    this._abort          = new AbortController();   // removes every listener on dispose
    const { signal }     = this._abort;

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
      this._canvas.addEventListener('mousemove',  e => this._onMove(e), { signal });
      this._canvas.addEventListener('mouseleave', () => { this._tip.style.display = 'none'; }, { signal });
    }

    // Forward clicks to user handlers — pointer-events on canvas are on by default
    this._canvas.style.pointerEvents = 'auto';
    this._canvas.addEventListener('click', e => this._onClick(e), { signal });

    // Interactive drag-to-pan and scroll-to-zoom
    if (interactive) this._setupInteraction();

    // Auto-resize on container changes — keeps projection fitted to new size
    this._resizeObs = new ResizeObserver(() => this._handleResize());
    this._resizeObs.observe(this._el);

    // ── d3-geo projection ────────────────────────────────────────────────
    this._proj = projectionCtor();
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
    return this._addField('pcolormesh', lons, lats, field, opts);
  }

  /**
   * Banded colour-filled field — equivalent to ax.contourf() in cartopy.
   * Bands break at the same thresholds contour() draws for the same `levels`
   * (a band count or explicit edges), coloured across the whole colormap.
   * @param {number|number[]} opts.levels  Number of bands, or explicit edges
   */
  contourf(lons, lats, field, opts = {}) {
    return this._addField('contourf', lons, lats, field, { levels: 12, ...opts });
  }

  // Field layers rasterise into one canvas; the most recent one is drawn.
  _addField(type, lons, lats, field, opts) {
    const id = ++this._nextId;
    this._layers.push({ id, type, opts, raster: rasterField(type, lons, lats, field, opts) });
    this._paintRaster();
    return id;
  }

  /**
   * Contour isolines rendered as SVG paths projected through the map.
   * Equivalent to ax.contour() in cartopy.
   */
  contour(lons, lats, field, opts = {}) {
    const id = ++this._nextId;
    const isolines = contourIsolines(lons, lats, field, opts);
    const g = this._renderContourSvg(isolines, opts);
    this._svg.appendChild(g);
    this._layers.push({ id, type: 'contour', opts, isolines, svgGroup: g });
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
    layer.render(g, p => this._proj(p));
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
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const coord = this._invert(x, y);
    if (!coord) return;
    const [lon, lat] = coord;
    const value = this._topField()?.raster.grid.sample(lon, lat) ?? NaN;
    for (const fn of this._clickHandlers) fn({ lat, lon, value, x, y });
  }

  /**
   * Geographic [lon, lat] under canvas pixel (px, py), or null off the map —
   * outside an azimuthal disc, or where the inverse does not project back to
   * the pixel (the repeated copies beyond a projection's edge).
   */
  _invert(px, py) {
    if (this._projKey === 'orthographic') {
      const [tx, ty] = this._proj.translate();
      const sc = this._proj.scale();
      if ((px - tx) ** 2 + (py - ty) ** 2 > sc * sc) return null;
    }
    const coord = this._proj.invert([px, py]);
    if (!coord || !Number.isFinite(coord[0]) || !Number.isFinite(coord[1])) return null;
    const back = this._proj(coord);
    if (back && (Math.abs(back[0] - px) > 1 || Math.abs(back[1] - py) > 1)) return null;
    return coord;
  }

  _setupInteraction() {
    const { signal } = this._abort;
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
    }, { signal });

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
    window.addEventListener('mousemove', onMove, { signal });
    window.addEventListener('mouseup', onUp, { signal });

    // Suppress click after drag
    this._canvas.addEventListener('click', (e) => {
      if (dragMoved) { e.stopImmediatePropagation(); dragMoved = false; }
    }, { capture: true, signal });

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
    }, { passive: false, signal });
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
            formatLon(m.lon, dms), 'middle', 'hanging');
    }
    // Parallel labels: left-most visible point of each parallel.
    for (const pl of parallels) {
      const pts = pl.coords.map(c => this._proj(c)).filter(p => this._inView(p));
      if (!pts.length) continue;
      const p = pts.reduce((a, b) => (b[0] < a[0] ? b : a));
      label(Math.max(p[0] - labelPadding, 2), p[1],
            formatLat(pl.lat, dms), 'end', 'middle');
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
          // The overlay SVG ignores the pointer so the map can pan beneath it;
          // a marker with a tooltip has to take hover itself.
          el.style.pointerEvents = 'auto';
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
      gl.layer.render(g, pt => this._proj(pt));
    }
  }

  // ── Animation ─────────────────────────────────────────────────────────────

  /**
   * Animate through field frames. Same API as GeoSphere.animate(): frames is
   * an array of { lons, lats, field } or the compact
   * { lons, lats, frames: [{ field, coord_value }] } from unpackFrames().
   *
   * options: type ('pcolormesh' | 'contourf' | 'contour'), interval, loop,
   * autoplay, layerOptions, onFrame(index, frame), labels.
   *
   * The animation is one layer: clear(handle.id) removes it. Returns the
   * animation handle (see createAnimation) with its layer `id`.
   */
  animate(frames, options = {}) {
    const {
      type = 'pcolormesh', interval = 600, loop = true, autoplay = true,
      layerOptions = {}, onFrame = null, labels = null,
    } = options;
    const { list, lons, lats } = normalizeFrames(frames);
    let layerId = null;
    const render = (i) => {
      const f = list[i];
      if (layerId !== null) this.clear(layerId);
      layerId = this[type](lons ?? f.lons, lats ?? f.lats, f.field, layerOptions);
      handle.id = layerId;
      onFrame?.(i, f);
    };
    const frameLabels = labels
      ?? (list.every(f => f.coord_value != null) ? list.map(f => String(f.coord_value)) : null);
    const handle = createAnimation(list.length, render, { interval, loop, labels: frameLabels });
    this._animations.push(handle);
    handle.seek(0);
    if (autoplay) handle.play();
    return handle;
  }

  // ── Layer management ──────────────────────────────────────────────────────

  /** Remove layers by id (as returned by the plot call) or by type. */
  clear(idOrType) {
    const removed = this._layers.filter(l => l.id === idOrType || l.type === idOrType);
    if (!removed.length) return;
    for (const l of removed) l.svgGroup?.remove();
    this._layers = this._layers.filter(l => !removed.includes(l));
    if (removed.some(l => l.raster)) this._paintRaster();
  }

  clearAll() {
    this._layers.forEach(l => l.svgGroup?.remove());
    this._layers = [];
    this._geoLayers.forEach(gl => gl.svgGroup?.remove());
    this._geoLayers = [];
    this._paintRaster();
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
    this._animations.forEach(a => a.pause());
    this._animations = [];
    this._abort.abort();
    this._resizeObs.disconnect();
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

  _redrawAll() {
    this._path = geoPath().projection(this._proj);

    // 1. Update static SVG elements
    this._sphereEl.setAttribute('d', this._path({ type: 'Sphere' }));
    if (this._gratEl) this._gratEl.setAttribute('d', this._path(geoGraticule()()));

    // 2. Repaint the raster (background image and top field layer)
    this._paintRaster();

    // 3. Re-render contour isoline SVG paths through updated projection
    for (const layer of this._layers) {
      if (layer.type !== 'contour') continue;
      const g = this._renderContourSvg(layer.isolines, layer.opts);
      layer.svgGroup.replaceWith(g);
      layer.svgGroup = g;
    }

    // 4. Re-render cached GeoJSON features
    for (const fg of this._featureGroups) {
      if (fg.geojson) this._renderFeature(fg);
    }

    // 5. Re-render quiver layers through the new projection
    for (const layer of this._layers) {
      if (layer.type === 'quiver') layer.qLayer.render(layer.svgGroup, p => this._proj(p));
    }

    // 6. Re-render markers
    for (const m of this._markers) this._renderMarker(m);

    // 7. Re-render gridlines and plot/scatter/text/geojson/barb overlays
    this._renderGridlines();
    for (const gl of this._geoLayers) this._renderGeoLayer(gl);
  }

  // Projects precomputed isolines (see contourIsolines) into an SVG <g>, for
  // contour() and for every redraw after a pan, zoom or resize.
  _renderContourSvg(isolines, opts) {
    const { color = 'rgba(255,255,255,0.75)', alpha = 0.9, linewidth = 1.2, chaikin = 2 } = opts;
    const g = document.createElementNS(this._NS, 'g');
    g.setAttribute('opacity', String(alpha));

    // A jump this long on screen is a projection seam (antimeridian wrap or
    // the far side of an azimuthal disc), not a step along the isoline.
    const splitDist = Math.max(100, this._w * 0.25);

    for (const { stroke, runs } of isolines) {
      for (const run of runs) {
        for (const seg of this._splitAtSeams(run, splitDist)) {
          if (seg.length < 2) continue;
          const el = document.createElementNS(this._NS, 'path');
          el.setAttribute('d', this._path({
            type: 'LineString', coordinates: chaikin > 0 ? chaikinSmooth(seg, chaikin) : seg,
          }));
          el.setAttribute('fill', 'none');
          el.setAttribute('stroke', stroke ?? color);
          el.setAttribute('stroke-width', String(linewidth));
          g.appendChild(el);
        }
      }
    }
    return g;
  }

  /** Split a lon/lat polyline where it fails to project or jumps across the map. */
  _splitAtSeams(line, splitDist) {
    const segments = [];
    let current = [];
    let last = null;
    for (const pt of line) {
      const p = this._proj(pt);
      const ok = p && Number.isFinite(p[0]) && Number.isFinite(p[1]);
      if (!ok || (last && (p[0] - last[0]) ** 2 + (p[1] - last[1]) ** 2 > splitDist ** 2)) {
        if (current.length) segments.push(current);
        current = [];
      }
      if (ok) current.push(pt);
      last = ok ? p : null;
    }
    if (current.length) segments.push(current);
    return segments;
  }

  // ── Internals ─────────────────────────────────────────────────────────────

  _topField() {
    for (let k = this._layers.length - 1; k >= 0; k--) {
      if (this._layers[k].raster) return this._layers[k];
    }
    return null;
  }

  /**
   * Repaint the raster canvas — the background image and the most recent
   * field layer — by inverting the projection at every pixel. Rasterises at
   * most RASTER_CAP px wide and lets the browser upscale, so the cost is
   * bounded whatever the display size.
   */
  _paintRaster() {
    const layer = this._topField();
    const bg = this._bgImageData;
    this._ctx.clearRect(0, 0, this._w, this._h);
    if (!layer && !bg) return;

    const rW = Math.min(this._w, RASTER_CAP);
    const rH = Math.round(rW * (this._h / this._w));
    const scaleX = this._w / rW, scaleY = this._h / rH;
    const raster = document.createElement('canvas');
    raster.width = rW;
    raster.height = rH;
    const rCtx = raster.getContext('2d');
    const img = rCtx.createImageData(rW, rH);
    const buf = img.data;
    const field = layer?.raster;
    const alpha = field ? field.alpha : 0;
    const rgb = [0, 0, 0];

    for (let ry = 0; ry < rH; ry++) {
      for (let rx = 0; rx < rW; rx++) {
        const coord = this._invert((rx + 0.5) * scaleX, (ry + 0.5) * scaleY);
        if (!coord) continue;
        const [lon, lat] = coord;
        const idx = (ry * rW + rx) * 4;
        const val = field ? field.grid.sample(lon, lat) : NaN;
        const painted = !Number.isNaN(val) && field.colorAt(val, rgb);

        if (bg) {
          const bx = Math.round(((lon + 180) / 360) * (bg.width - 1));
          const by = Math.round(((90 - lat) / 180) * (bg.height - 1));
          const src = (by * bg.width + bx) * 4;
          for (let c = 0; c < 3; c++) {
            buf[idx + c] = painted ? Math.round(rgb[c] * alpha + bg.data[src + c] * (1 - alpha)) : bg.data[src + c];
          }
          buf[idx + 3] = 255;
        } else if (painted) {
          buf[idx] = rgb[0];
          buf[idx + 1] = rgb[1];
          buf[idx + 2] = rgb[2];
          buf[idx + 3] = Math.round(alpha * 255);
        }
      }
    }
    rCtx.putImageData(img, 0, 0);
    this._ctx.drawImage(raster, 0, 0, this._w, this._h);
  }

  _onMove(e) {
    const layer = this._topField();
    if (!layer) return;
    const rect = this._canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const coord = this._invert(px, py);
    const val = coord ? layer.raster.grid.sample(coord[0], coord[1]) : NaN;
    if (Number.isNaN(val)) { this._tip.style.display = 'none'; return; }

    const { name = null, units = null } = layer.opts;
    const valStr = formatTick(val, layer.raster.step) + (units ? ` ${units}` : '');
    this._tip.textContent = `${name ? `${name}: ${valStr}` : valStr}\n${formatLat(coord[1])}  ${formatLon(coord[0])}`;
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
 * Isolines in lon/lat with their stroke colour (null = the layer colour),
 * computed once per layer: they do not depend on the projection.
 */
function contourIsolines(lons, lats, field, opts) {
  const { levels = 8, cmap = null } = opts;
  const geom = computeContourGeometry(lons, lats, field, { ...opts, levels });
  const colorFn = cmap ? resolveColormap(cmap) : null;
  return isolineRuns(geom).map(({ value, runs }) => ({
    runs,
    stroke: colorFn ? `rgb(${colorFn(Math.max(0, Math.min(1, geom.norm.norm(value)))).join(',')})` : null,
  }));
}

/**
 * Prepare a field layer for rasterising: a grid sampler plus colorAt(v, out),
 * which writes the layer colour of value v into out and returns true. Smooth
 * fields look up a 256-entry colormap table; banded ones take their band's
 * colour, with the same thresholds and colours as the globe's contourf.
 */
function rasterField(type, lons, lats, field, opts) {
  const { cmap = 'viridis', alpha = 0.85, vmin = null, vmax = null, levels = 12 } = opts;
  const grid = gridSampler(lons, lats, field);
  const [lo, hi] = resolveRange(grid.values, vmin, vmax);
  const n = makeNorm({ ...opts, vmin: lo, vmax: hi });
  const colorFn = resolveColormap(cmap);
  // Readout precision: about three significant digits of the colour range.
  const step = 10 ** (Math.floor(Math.log10(Math.abs(hi - lo) || 1)) - 2);
  const clampedAlpha = Math.max(0, Math.min(1, alpha));

  if (type === 'contourf') {
    const thresholds = levelThresholds(levels, n);
    const colors = Array.from({ length: thresholds.length + 1 },
      (_, k) => bandColor(colorFn, k, thresholds.length + 1));
    return {
      grid, step, alpha: clampedAlpha,
      colorAt(v, out) {
        const c = colors[bandIndex(thresholds, v)];
        out[0] = c[0]; out[1] = c[1]; out[2] = c[2];
        return true;
      },
    };
  }
  const lut = colormapLut(colorFn);
  return {
    grid, step, alpha: clampedAlpha,
    colorAt(v, out) {
      const k = Math.round(Math.max(0, Math.min(1, n.norm(v))) * 255) * 3;
      out[0] = lut[k]; out[1] = lut[k + 1]; out[2] = lut[k + 2];
      return true;
    },
  };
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
