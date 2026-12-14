import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FieldLayer } from './FieldLayer.js';
import { ContourLayer } from './ContourLayer.js';
import { featureUrl } from './features.js';
import { resolveColormap } from './colormaps.js';
import { latLngToXyz, lineMesh, geojsonToPositions } from './sphere.js';
import { createAnimation, normalizeFrames } from './animation.js';
import { escapeHtml, formatLat, formatLon } from './format.js';

const GLOBE_RADIUS = 100;

const DEFAULTS = {
  globeTexture: 'https://unpkg.com/three-globe/example/img/earth-night.jpg',
  bumpTexture:  'https://unpkg.com/three-globe/example/img/earth-topology.png',
  background:   '#090912',
  autoRotate:   false,
  autoRotateSpeed: 0.5,
  minDistance:  GLOBE_RADIUS * 1.002,
  maxDistance:  GLOBE_RADIUS * 8.0,
  enableZoom:   true,
  zoomSpeed:    1.3,
};

export class GeoSphere {
  #scene;
  #camera;
  #renderer;
  #controls;
  #layers = [];      // { id, type, layer }
  #featureLines = [];
  #geoJsonMeshes = [];
  #resizeObserver = null;
  #abort = new AbortController();   // removes every DOM listener on dispose
  #markers = [];
  #markerHitboxes = [];
  #rafId = null;
  #labels = [];
  #labelsContainer = null;
  #tooltipEl = null;
  #raycaster = null;
  #mouse = null;
  #hoveredMarker = null;
  #container = null;
  #nextId = 0;

  constructor(container, options = {}) {
    const el = typeof container === 'string'
      ? document.querySelector(container)
      : container;
    if (!el) throw new Error('terraplot: container element not found');
    this.#container = el;

    if (window.getComputedStyle && getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
    }

    // HTML labels overlay container
    this.#labelsContainer = document.createElement('div');
    Object.assign(this.#labelsContainer.style, {
      position: 'absolute',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: '2',
    });
    el.appendChild(this.#labelsContainer);

    // Interactive Tooltip element
    this.#tooltipEl = document.createElement('div');
    this.#tooltipEl.className = 'tp-globe-tooltip';
    Object.assign(this.#tooltipEl.style, {
      position: 'absolute',
      zIndex: '200',
      pointerEvents: 'none',
      display: 'none',
      background: 'rgba(15, 23, 42, 0.94)',
      backdropFilter: 'blur(12px)',
      border: '1px solid #38bdf8',
      borderRadius: '8px',
      padding: '10px 14px',
      color: '#f8fafc',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: '0.75rem',
      lineHeight: '1.4',
      boxShadow: '0 12px 28px rgba(0,0,0,0.75)',
      maxWidth: '320px',
      transition: 'opacity 0.12s ease',
    });
    el.appendChild(this.#tooltipEl);

    const opts = { ...DEFAULTS, ...options };

    // Renderer
    this.#renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.#renderer.setPixelRatio(window.devicePixelRatio);
    this.#renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(this.#renderer.domElement);

    // Scene + background
    this.#scene = new THREE.Scene();
    this.#scene.background = new THREE.Color(opts.background);

    // Camera with near-clipping 0.05 for deep ground zoom
    this.#camera = new THREE.PerspectiveCamera(42, el.clientWidth / el.clientHeight, 0.05, 50000);
    this.#camera.position.z = GLOBE_RADIUS * 2.5;

    // Lighting
    this.#scene.add(new THREE.AmbientLight(0xffffff, 0.90));
    const sun = new THREE.DirectionalLight(0xffffff, 0.80);
    sun.position.set(300, 200, 300);
    this.#scene.add(sun);
    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.35);
    fillLight.position.set(-300, -200, -300);
    this.#scene.add(fillLight);

    // Globe surface texture
    let globeTex = opts.globeTexture;
    let bumpTex  = opts.bumpTexture;
    if (opts.earthSurface === 'satellite') {
      globeTex = 'https://unpkg.com/three-globe/example/img/earth-night.jpg';
      bumpTex  = 'https://unpkg.com/three-globe/example/img/earth-topology.png';
    } else if (opts.earthSurface === 'shaded_relief' || opts.earthSurface === 'stock') {
      globeTex = 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
      bumpTex  = 'https://unpkg.com/three-globe/example/img/earth-topology.png';
    } else if (opts.earthSurface === 'outline' || opts.earthSurface === 'none') {
      globeTex = '#071126';
      bumpTex  = 'none';
    } else if (opts.earthSurface &&
               (opts.earthSurface.startsWith('http') ||
                opts.earthSurface.startsWith('/') ||
                opts.earthSurface.startsWith('.'))) {
      globeTex = opts.earthSurface;
    }

    const loader = new THREE.TextureLoader();
    const loadColor = (url) => {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };
    const globeGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 96, 48);
    const materialOpts = {
      specular:   new THREE.Color(0x222222),
      shininess:  15,
    };
    if (globeTex && globeTex.startsWith('#')) {
      materialOpts.color = new THREE.Color(globeTex);
      materialOpts.emissive = new THREE.Color(0x020712);
    } else if (globeTex && globeTex !== 'none') {
      materialOpts.map = loadColor(globeTex);
      if (bumpTex && bumpTex !== 'none') {
        materialOpts.bumpMap = loader.load(bumpTex);
        materialOpts.bumpScale = 0.5;
      }
    } else {
      materialOpts.color = new THREE.Color('#071126');
    }
    const globeMat = new THREE.MeshPhongMaterial(materialOpts);
    this.#scene.add(new THREE.Mesh(globeGeo, globeMat));

    // Orbit controls with infinite ground-level zoom
    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.autoRotate      = opts.autoRotate;
    this.#controls.autoRotateSpeed = opts.autoRotateSpeed;
    this.#controls.enableDamping   = true;
    this.#controls.dampingFactor   = 0.05;
    this.#controls.enableZoom      = opts.enableZoom;
    this.#controls.zoomSpeed       = opts.zoomSpeed;
    this.#controls.minDistance     = opts.minDistance;
    this.#controls.maxDistance     = opts.maxDistance;

    // Raycaster for interactive tooltips
    this.#raycaster = new THREE.Raycaster();
    this.#mouse = new THREE.Vector2();

    const { signal } = this.#abort;
    this.#renderer.domElement.addEventListener('mousemove', (e) => this.#onMouseMove(e), { signal });
    this.#renderer.domElement.addEventListener('mouseleave', () => this.#hideTooltip(), { signal });

    this.#resizeObserver = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      if (w === 0 || h === 0) return;
      this.#camera.aspect = w / h;
      this.#camera.updateProjectionMatrix();
      this.#renderer.setSize(w, h);
      this.#syncLineWidths(this.#scene);
    });
    this.#resizeObserver.observe(el);

    this.#loop();
  }

  /** Fat lines (LineMaterial) measure their pixel width against the canvas size. */
  #syncLineWidths(root) {
    const { clientWidth: w, clientHeight: h } = this.#container;
    root.traverse(o => { if (o.material?.isLineMaterial) o.material.resolution.set(w, h); });
  }

  #addToScene(object) {
    this.#syncLineWidths(object);
    this.#scene.add(object);
  }

  #loop() {
    this.#rafId = requestAnimationFrame(() => this.#loop());
    this.#controls.update();

    if (this.#labels.length > 0) {
      const width = this.#renderer.domElement.clientWidth;
      const height = this.#renderer.domElement.clientHeight;
      this.#labels.forEach(lbl => {
        const visible = lbl.pos3d.dot(this.#camera.position) > 0;
        if (visible) {
          const proj = lbl.pos3d.clone().project(this.#camera);
          const x = (proj.x * 0.5 + 0.5) * width;
          const y = (-proj.y * 0.5 + 0.5) * height;
          lbl.el.style.left = `${x}px`;
          lbl.el.style.top = `${y}px`;
          lbl.el.style.display = 'block';
        } else {
          lbl.el.style.display = 'none';
        }
      });
    }

    this.#renderer.render(this.#scene, this.#camera);
  }

  // ── Mouse & Tooltip Interaction ─────────────────────────────────────────────

  #onMouseMove(event) {
    const rect = this.#renderer.domElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.#mouse.x = (x / rect.width) * 2 - 1;
    this.#mouse.y = -(y / rect.height) * 2 + 1;

    this.#raycaster.setFromCamera(this.#mouse, this.#camera);
    const intersects = this.#raycaster.intersectObjects(this.#markerHitboxes);

    if (intersects.length > 0) {
      const hit = intersects[0].object;
      const data = hit.userData;
      this.#hoveredMarker = hit;
      this.#showTooltip(x, y, data);
      this.#renderer.domElement.style.cursor = 'pointer';
    } else {
      this.#hoveredMarker = null;
      this.#hideTooltip();
      this.#renderer.domElement.style.cursor = 'default';
    }
  }

  #showTooltip(x, y, data) {
    if (!this.#tooltipEl || !data) return;

    if (typeof data.tooltip === 'string') {
      // A string tooltip is caller-authored HTML.
      this.#tooltipEl.innerHTML = data.tooltip;
    } else if (typeof data.tooltip === 'object' && data.tooltip !== null) {
      const t = data.tooltip;
      const title = t.name || t.title || t.id || 'Marker';
      const badge = t.agency || t.type || t.category || null;
      let html = `<div style="font-weight:800; font-size:0.88rem; margin-bottom:4px; color:#38bdf8;">${escapeHtml(title)}</div>`;
      if (badge) {
        html += `<span style="background:#0284c7; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:0.65rem; font-weight:700; display:inline-block; margin-bottom:6px;">${escapeHtml(badge)}</span>`;
      }
      for (const [k, v] of Object.entries(t)) {
        if (['name', 'title', 'agency', 'type', 'category'].includes(k)) continue;
        const keyLabel = k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        html += `<div style="display:flex; justify-content:space-between; margin-bottom:3px; gap:8px;">
          <span style="color:#94a3b8;">${escapeHtml(keyLabel)}:</span>
          <span style="font-weight:700; color:#f8fafc;">${escapeHtml(v)}</span>
        </div>`;
      }
      this.#tooltipEl.innerHTML = html;
    } else if (data.label) {
      this.#tooltipEl.innerHTML = `<div style="font-weight:700; color:#38bdf8;">${escapeHtml(data.label)}</div>
        <div style="color:#94a3b8; font-size:0.7rem;">${formatLat(data.lat)}, ${formatLon(data.lon)}</div>`;
    }

    const tipW = 280;
    const tipH = 140;
    let posX = x + 16;
    let posY = y + 16;
    const w = this.#renderer.domElement.clientWidth;
    const h = this.#renderer.domElement.clientHeight;

    if (posX + tipW > w) posX = x - tipW - 10;
    if (posY + tipH > h) posY = y - tipH - 10;

    this.#tooltipEl.style.left = `${posX}px`;
    this.#tooltipEl.style.top = `${posY}px`;
    this.#tooltipEl.style.display = 'block';
  }

  #hideTooltip() {
    if (this.#tooltipEl) {
      this.#tooltipEl.style.display = 'none';
    }
  }

  // ── Camera Navigation ───────────────────────────────────────────────────────

  /** Look at (lat, lng) from `altitude` globe radii, orbiting the centre. */
  setPointOfView({ lat = 0, lng = 0, altitude = 2.5 } = {}) {
    this.#camera.position.set(...latLngToXyz(lat, lng, GLOBE_RADIUS * altitude));
    this.#camera.lookAt(0, 0, 0);
    this.#controls.target.set(0, 0, 0);
    this.#controls.update();
    return this;
  }

  /** Look at (lat, lon) from `altitude` globe radii, orbiting the surface point. */
  flyTo({ lat = 0, lon = 0, lng = lon, altitude = 1.8 } = {}) {
    this.#camera.position.set(...latLngToXyz(lat, lng, GLOBE_RADIUS * altitude));
    this.#controls.target.set(...latLngToXyz(lat, lng, GLOBE_RADIUS));
    this.#controls.update();
    return this;
  }

  setAutoRotate(enabled) {
    this.#controls.autoRotate = enabled;
    return this;
  }

  // ── 3D Markers & Scatter with Tooltips ──────────────────────────────────────

  /**
   * Place an interactive 3D marker at (lat, lon) on the globe.
   * Options:
   *   style: 'vertical_line' | 'needle' | 'dot' | 'pin' | 'sphere'
   *   color: hex or CSS string (default '#ef4444')
   *   height: vertical line length (default 2.4)
   *   size: dot/sphere radius (default 0.22)
   *   tooltip: string, HTML, or metadata object for hover tooltip card
   *   label: optional static text label
   */
  marker(lat, lon, options = {}) {
    const {
      style = 'vertical_line',
      color = '#ef4444',
      height = 2.4,
      size = 0.22,
      tooltip = null,
      label = null,
      altitude = 0.003,
    } = options;

    const baseRadius = GLOBE_RADIUS * (1 + altitude);
    const pBottom = new THREE.Vector3(...latLngToXyz(lat, lon, baseRadius));
    const pTop    = new THREE.Vector3(...latLngToXyz(lat, lon, baseRadius + height));

    const markerGroup = new THREE.Group();
    const id = ++this.#nextId;

    if (style === 'vertical_line' || style === 'needle' || style === 'pin') {
      // 1. Thin vertical line
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute([
        pBottom.x, pBottom.y, pBottom.z,
        pTop.x, pTop.y, pTop.z,
      ], 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(color),
        linewidth: 2.0,
        transparent: true,
        opacity: 0.95,
      });
      const lineMesh = new THREE.LineSegments(lineGeo, lineMat);
      markerGroup.add(lineMesh);

      // 2. Beacon tip dot
      const tipGeo = new THREE.SphereGeometry(size * 0.7, 12, 12);
      const tipMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });
      const tipMesh = new THREE.Mesh(tipGeo, tipMat);
      tipMesh.position.copy(pTop);
      markerGroup.add(tipMesh);

      // 3. Surface anchor dot
      const anchorGeo = new THREE.SphereGeometry(size * 0.5, 10, 10);
      const anchorMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });
      const anchorMesh = new THREE.Mesh(anchorGeo, anchorMat);
      anchorMesh.position.copy(pBottom);
      markerGroup.add(anchorMesh);
    } else {
      // Clean sphere/dot on the surface
      const dotGeo = new THREE.SphereGeometry(size, 16, 16);
      const dotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });
      const dotMesh = new THREE.Mesh(dotGeo, dotMat);
      dotMesh.position.copy(pBottom);
      markerGroup.add(dotMesh);
    }

    // Interactive Raycast Hitbox (Cylinder surrounding marker)
    const hitHeight = Math.max(height, size * 4);
    const hitGeo = new THREE.CylinderGeometry(0.7, 0.7, hitHeight, 8);
    hitGeo.translate(0, hitHeight / 2, 0);
    hitGeo.rotateX(Math.PI / 2);

    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.copy(pBottom);
    hitMesh.lookAt(pTop);
    hitMesh.userData = { id, lat, lon, label, tooltip, color, style };

    markerGroup.renderOrder = 30;
    this.#scene.add(markerGroup);
    this.#scene.add(hitMesh);
    this.#markers.push({ id, group: markerGroup, hitbox: hitMesh });
    this.#markerHitboxes.push(hitMesh);

    if (label) {
      this.text(lon, lat, label, { color: '#ffffff', dy: -14 });
    }

    return id;
  }

  /**
   * Scatter 3D markers across geographic arrays (lons, lats).
   */
  scatter(lons, lats, options = {}) {
    const {
      style = 'vertical_line',
      color = '#ef4444',
      height = 2.4,
      size = 0.22,
      tooltips = null,
      tooltip = null,
      values = null,
      cmap = 'viridis',
      vmin = null,
      vmax = null,
    } = options;

    const colorFn = (values && cmap) ? resolveColormap(cmap) : null;
    let lo = vmin, hi = vmax;
    if (colorFn && (lo == null || hi == null) && values) {
      lo = Math.min(...values); hi = Math.max(...values);
    }
    const range = (hi - lo) || 1;

    const n = Math.min(lons.length, lats.length);
    for (let i = 0; i < n; i++) {
      let c = color;
      if (colorFn && values && values[i] != null) {
        const t = Math.max(0, Math.min(1, (values[i] - lo) / range));
        c = `rgb(${colorFn(t).join(',')})`;
      }
      const tip = tooltips ? tooltips[i] : (tooltip || null);
      this.marker(lats[i], lons[i], { ...options, color: c, tooltip: tip, style, height, size });
    }
    return this;
  }

  clearMarkers() {
    for (const m of this.#markers) {
      this.#scene.remove(m.group);
      this.#scene.remove(m.hitbox);
    }
    this.#markers = [];
    this.#markerHitboxes = [];
    this.#hideTooltip();
    return this;
  }

  // ── Plot and GeoJSON Vectors ────────────────────────────────────────────────

  /**
   * Render lines or polygons on the 3D sphere from a coordinate array [[lon, lat], ...].
   */
  plot(coords, options = {}) {
    const { color = '#38bdf8', linewidth = 2.0, opacity = 0.95, altitude = 0.006 } = options;
    const positions = geojsonToPositions({ type: 'LineString', coordinates: coords },
                                         GLOBE_RADIUS * (1 + altitude));
    if (positions.length > 0) this.#addOverlay(positions, { color, linewidth, opacity, renderOrder: 20 });
    return this;
  }

  /**
   * Render the lines and polygon outlines of any GeoJSON object on the globe.
   */
  addGeoJSON(geojson, options = {}) {
    const { color = 'rgba(200,220,255,0.85)', linewidth = 1.0, opacity = 0.85, altitude = 0.005 } = options;
    const positions = geojsonToPositions(geojson, GLOBE_RADIUS * (1 + altitude));
    if (positions.length > 0) this.#addOverlay(positions, { color, linewidth, opacity, renderOrder: 18 });
    return this;
  }

  #addOverlay(positions, style) {
    const mesh = lineMesh(positions, style);
    this.#addToScene(mesh);
    this.#geoJsonMeshes.push(mesh);
  }

  text(lon, lat, str, options = {}) {
    const {
      color = '#e2e8f0',
      fontSize = 11,
      fontWeight = '600',
      dx = 0,
      dy = 0,
      altitude = 0.006,
    } = options;

    const pos = latLngToXyz(lat, lon, GLOBE_RADIUS * (1 + altitude));
    const pos3d = new THREE.Vector3(...pos);

    const labelEl = document.createElement('div');
    labelEl.textContent = str;
    Object.assign(labelEl.style, {
      position: 'absolute',
      color: color,
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: `${fontSize}px`,
      fontWeight: fontWeight,
      pointerEvents: 'none',
      transform: `translate(calc(-50% + ${dx}px), calc(-100% + ${dy}px))`,
      whiteSpace: 'nowrap',
      textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
      display: 'none',
    });
    this.#labelsContainer.appendChild(labelEl);
    this.#labels.push({ pos3d, el: labelEl, name: str });
    return this;
  }

  // ── Field layers ─────────────────────────────────────────────────────────────

  pcolormesh(lons, lats, field, options = {}) {
    return this.#addLayer('pcolormesh', new FieldLayer(lons, lats, field, { ...options, levels: null }, GLOBE_RADIUS));
  }

  contourf(lons, lats, field, options = {}) {
    const levels = options.levels ?? 12;
    return this.#addLayer('contourf', new FieldLayer(lons, lats, field, { ...options, levels }, GLOBE_RADIUS));
  }

  contour(lons, lats, field, options = {}) {
    return this.#addLayer('contour', new ContourLayer(lons, lats, field, options, GLOBE_RADIUS));
  }

  /** Register a layer ({ mesh, dispose() }) and return its id. */
  #addLayer(type, layer) {
    const id = `${type}_${++this.#nextId}`;
    this.#addToScene(layer.mesh);
    this.#layers.push({ id, type, layer });
    return id;
  }

  // ── Feature lines ────────────────────────────────────────────────────────────

  /**
   * Natural Earth line work ('coastlines', 'borders', …) or city labels
   * ('cities'). Options: color, linewidth (px; above 1 draws fat lines),
   * opacity, altitude, scale ('110m' | '50m' | '10m'), url.
   */
  addFeature(feature, options = {}) {
    const {
      color = '#ffffff', linewidth = 1.0, opacity = 0.85,
      altitude = 0.005, scale = '110m', url = featureUrl(feature, scale),
    } = options;
    if (!url) throw new Error(`terraplot: unknown feature "${feature}"`);

    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status} fetching ${url}`);
        return r.json();
      })
      .then(geojson => {
        if (geojson.features?.[0]?.geometry?.type === 'Point') {
          for (const f of geojson.features) {
            const name = f.properties.NAME || f.properties.name || f.properties.NAMEASCII;
            if (!name) continue;
            const [lng, lat] = f.geometry.coordinates;
            this.text(lng, lat, name, { color, altitude });
          }
          return;
        }
        const positions = geojsonToPositions(geojson, GLOBE_RADIUS * (1 + altitude));
        if (positions.length === 0) return;
        const mesh = lineMesh(positions, { color, linewidth, opacity, renderOrder: 15 });
        this.#addToScene(mesh);
        this.#featureLines.push(mesh);
      });
    return this;
  }

  // ── Animation ────────────────────────────────────────────────────────────────

  /**
   * Step through frames of a field — an array of { lons, lats, field }, or the
   * compact { lons, lats, frames: [{ field, coord_value }] } from
   * unpackFrames(). The animation is one layer: clear(handle.id) removes it.
   *
   * options:
   *   type          'pcolormesh' | 'contourf' | 'contour' (default 'pcolormesh')
   *   interval      ms between frames (default 600)
   *   loop          wrap around at the end (default true)
   *   autoplay      start playing at once (default true)
   *   layerOptions  passed to the layer, as for pcolormesh() etc.
   *   onFrame       callback(index, frame) after each frame is shown
   *   labels        label per frame (default: each frame's coord_value)
   *   cache         how many built frames to keep (default 64, about 2 MB
   *                 each); frames past that are rebuilt every time they show
   *
   * Returns the animation handle (see createAnimation) with its layer `id`.
   */
  animate(frames, options = {}) {
    const {
      type = 'pcolormesh', interval = 600, loop = true, autoplay = true,
      layerOptions = {}, onFrame = null, labels = null, cache = 64,
    } = options;
    const { list, lons, lats } = normalizeFrames(frames);
    const build = (f) => {
      const args = [lons ?? f.lons, lats ?? f.lats, f.field];
      if (type === 'contour') return new ContourLayer(...args, layerOptions, GLOBE_RADIUS);
      const levels = type === 'contourf' ? (layerOptions.levels ?? 12) : null;
      return new FieldLayer(...args, { ...layerOptions, levels }, GLOBE_RADIUS);
    };

    const group = new THREE.Group();
    const built = new Map();         // frame index → layer, up to `cache` of them
    let shown = null;
    const render = (i) => {
      let layer = built.get(i);
      if (!layer) {
        layer = build(list[i]);
        this.#syncLineWidths(layer.mesh);
        if (built.size < cache) built.set(i, layer);
      }
      if (shown && shown !== layer) {
        group.remove(shown.mesh);
        if (![...built.values()].includes(shown)) shown.dispose();
      }
      group.add(layer.mesh);
      shown = layer;
      onFrame?.(i, list[i]);
    };

    const frameLabels = labels
      ?? (list.every(f => f.coord_value != null) ? list.map(f => String(f.coord_value)) : null);
    const anim = createAnimation(list.length, render, { interval, loop, labels: frameLabels });
    const id = this.#addLayer(type, {
      mesh: group,
      dispose: () => {
        anim.pause();
        if (shown && ![...built.values()].includes(shown)) shown.dispose();
        for (const layer of built.values()) layer.dispose();
        built.clear();
      },
    });
    anim.seek(0);
    if (autoplay) anim.play();
    return Object.assign(anim, { id });
  }

  // ── Layer management ─────────────────────────────────────────────────────────

  /** Remove layers by id (as returned by the plot call) or by type. */
  clear(typeOrId) {
    this.#layers = this.#layers.filter(({ id, type, layer }) => {
      if (id !== typeOrId && type !== typeOrId) return true;
      this.#scene.remove(layer.mesh);
      layer.dispose();
      return false;
    });
    return this;
  }

  /** Remove every field layer, animation, overlay, marker and label. */
  clearAll() {
    for (const { layer } of this.#layers) {
      this.#scene.remove(layer.mesh);
      layer.dispose();
    }
    this.#layers = [];
    for (const m of this.#geoJsonMeshes) disposeMesh(this.#scene, m);
    this.#geoJsonMeshes = [];
    this.clearMarkers();
    this.#labelsContainer.replaceChildren();
    this.#labels = [];
    return this;
  }

  dispose() {
    cancelAnimationFrame(this.#rafId);
    this.clearAll();
    for (const m of this.#featureLines) disposeMesh(this.#scene, m);
    this.#featureLines = [];
    this.#resizeObserver.disconnect();
    this.#abort.abort();
    this.#controls.dispose();
    this.#renderer.dispose();
    this.#renderer.domElement.remove();
    this.#labelsContainer.remove();
    this.#tooltipEl.remove();
  }

  get scene()       { return this.#scene; }
  get camera()      { return this.#camera; }
  get controls()    { return this.#controls; }
  get globeRadius() { return GLOBE_RADIUS; }
}

function disposeMesh(scene, mesh) {
  scene.remove(mesh);
  mesh.geometry.dispose();
  mesh.material.dispose();
}
