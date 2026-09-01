import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { FieldLayer } from './FieldLayer.js';
import { ContourLayer } from './ContourLayer.js';
import { FEATURE_URLS } from './features.js';
import { resolveColormap } from './colormaps.js';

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
    const globeGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 96, 48);
    const materialOpts = {
      specular:   new THREE.Color(0x222222),
      shininess:  15,
    };
    if (globeTex && globeTex.startsWith('#')) {
      materialOpts.color = new THREE.Color(globeTex);
      materialOpts.emissive = new THREE.Color(0x020712);
    } else if (globeTex && globeTex !== 'none') {
      materialOpts.map = loader.load(globeTex);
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

    this.#renderer.domElement.addEventListener('mousemove', (e) => this.#onMouseMove(e));
    this.#renderer.domElement.addEventListener('mouseleave', () => this.#hideTooltip());

    // Resize
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      if (w === 0 || h === 0) return;
      this.#camera.aspect = w / h;
      this.#camera.updateProjectionMatrix();
      this.#renderer.setSize(w, h);
      for (const m of this.#featureLines) {
        if (m.material?.isLineMaterial) {
          m.material.resolution.set(this.#renderer.domElement.width, this.#renderer.domElement.height);
        }
      }
    });
    ro.observe(el);

    this.#loop();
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
      this.#tooltipEl.innerHTML = data.tooltip;
    } else if (typeof data.tooltip === 'object' && data.tooltip !== null) {
      const t = data.tooltip;
      const title = t.name || t.title || t.id || 'Marker';
      const badge = t.agency || t.type || t.category || null;
      let html = `<div style="font-weight:800; font-size:0.88rem; margin-bottom:4px; color:#38bdf8;">📍 ${title}</div>`;
      if (badge) {
        html += `<span style="background:#0284c7; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:0.65rem; font-weight:700; display:inline-block; margin-bottom:6px;">${badge}</span>`;
      }
      for (const [k, v] of Object.entries(t)) {
        if (['name', 'title', 'agency', 'type', 'category'].includes(k)) continue;
        const keyLabel = k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        html += `<div style="display:flex; justify-content:space-between; margin-bottom:3px; gap:8px;">
          <span style="color:#94a3b8;">${keyLabel}:</span>
          <span style="font-weight:700; color:#f8fafc;">${v}</span>
        </div>`;
      }
      this.#tooltipEl.innerHTML = html;
    } else if (data.label) {
      this.#tooltipEl.innerHTML = `<div style="font-weight:700; color:#38bdf8;">📍 ${data.label}</div>
        <div style="color:#94a3b8; font-size:0.7rem;">${data.lat.toFixed(3)}°N, ${data.lon.toFixed(3)}°W</div>`;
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

  setPointOfView({ lat = 0, lng = 0, altitude = 2.5 } = {}) {
    const phi   = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    const r     = GLOBE_RADIUS * altitude;
    this.#camera.position.set(
      -r * Math.sin(phi) * Math.cos(theta),
       r * Math.cos(phi),
       r * Math.sin(phi) * Math.sin(theta),
    );
    this.#camera.lookAt(0, 0, 0);
    this.#controls.target.set(0, 0, 0);
    this.#controls.update();
    return this;
  }

  flyTo({ lat = 0, lon = 0, lng = 0, altitude = 1.8 } = {}) {
    const targetLng = lng || lon;
    const phi   = (90 - lat) * (Math.PI / 180);
    const theta = (targetLng + 180) * (Math.PI / 180);
    const r     = GLOBE_RADIUS * altitude;

    const targetPos = latLngToXyz(lat, targetLng, GLOBE_RADIUS);
    this.#camera.position.set(
      -r * Math.sin(phi) * Math.cos(theta),
       r * Math.cos(phi),
       r * Math.sin(phi) * Math.sin(theta),
    );
    this.#controls.target.set(targetPos[0], targetPos[1], targetPos[2]);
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
    const pBottom = latLngToVector3(lat, lon, baseRadius);
    const pTop    = latLngToVector3(lat, lon, baseRadius + height);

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
        c = colorFn(t);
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
    const {
      color = '#38bdf8',
      linewidth = 2.0,
      opacity = 0.95,
      altitude = 0.006,
    } = options;

    const r = GLOBE_RADIUS * (1 + altitude);
    const positions = [];
    for (let i = 0; i < coords.length - 1; i++) {
      const p1 = latLngToXyz(coords[i][1], coords[i][0], r);
      const p2 = latLngToXyz(coords[i+1][1], coords[i+1][0], r);
      positions.push(...p1, ...p2);
    }

    if (positions.length === 0) return this;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(color),
      linewidth,
      transparent: opacity < 1,
      opacity,
      depthWrite: false,
    });
    const mesh = new THREE.LineSegments(geo, mat);
    mesh.renderOrder = 20;
    this.#scene.add(mesh);
    this.#geoJsonMeshes.push(mesh);
    return this;
  }

  /**
   * Render arbitrary GeoJSON geometries on the 3D globe.
   */
  addGeoJSON(geojson, options = {}) {
    const {
      color = 'rgba(200,220,255,0.85)',
      linewidth = 1.0,
      opacity = 0.85,
      altitude = 0.005,
    } = options;

    const positions = geojsonToPositions(geojson, GLOBE_RADIUS * (1 + altitude));
    if (positions.length === 0) return this;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(color),
      linewidth,
      transparent: opacity < 1,
      opacity,
      depthWrite: false,
    });
    const mesh = new THREE.LineSegments(geo, mat);
    mesh.renderOrder = 18;
    this.#scene.add(mesh);
    this.#geoJsonMeshes.push(mesh);
    return this;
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
    return this.#addField('pcolormesh', lons, lats, field, { ...options, levels: null });
  }

  contourf(lons, lats, field, options = {}) {
    const levels = options.levels ?? 12;
    return this.#addField('contourf', lons, lats, field, { ...options, levels });
  }

  contour(lons, lats, field, options = {}) {
    const layer = new ContourLayer(lons, lats, field, options, GLOBE_RADIUS);
    this.#scene.add(layer.mesh);
    const id = `contour_${Date.now()}`;
    this.#layers.push({ id, type: 'contour', layer });
    return id;
  }

  #addField(type, lons, lats, field, options) {
    const layer = new FieldLayer(lons, lats, field, options, GLOBE_RADIUS);
    this.#scene.add(layer.mesh);
    const id = `${type}_${Date.now()}`;
    this.#layers.push({ id, type, layer });
    return id;
  }

  // ── Feature lines ────────────────────────────────────────────────────────────

  addFeature(feature, options = {}) {
    const {
      color = '#ffffff', linewidth = 1.0, opacity = 0.85,
      altitude = 0.005, url: urlOverride = null,
    } = options;
    const url = urlOverride ?? FEATURE_URLS[feature];
    if (!url) { console.warn(`terraplot: unknown feature "${feature}"`); return this; }

    fetch(url)
      .then(r => r.json())
      .then(geojson => {
        if (geojson.features && geojson.features.length > 0 && geojson.features[0].geometry && geojson.features[0].geometry.type === 'Point') {
          geojson.features.forEach(f => {
            const name = f.properties.NAME || f.properties.name || f.properties.NAMEASCII;
            if (!name) return;
            const [lng, lat] = f.geometry.coordinates;
            this.text(lng, lat, name, { color, altitude });
          });
          return;
        }

        const positions = geojsonToPositions(geojson, GLOBE_RADIUS * (1 + altitude));
        if (!positions || positions.length === 0) return;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        const mat = new THREE.LineBasicMaterial({
          color: new THREE.Color(color),
          linewidth,
          opacity,
          transparent: opacity < 1,
          depthWrite: false,
        });
        const mesh = new THREE.LineSegments(geo, mat);
        mesh.renderOrder = 15;
        this.#scene.add(mesh);
        this.#featureLines.push(mesh);
      })
      .catch(err => {
        console.warn(`terraplot: failed to load feature "${feature}":`, err);
      });
    return this;
  }

  // ── Animation ────────────────────────────────────────────────────────────────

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
      idx++;
      if (idx >= frameList.length) {
        if (loop) idx = 0;
        else { pause(); return; }
      }
      show(idx);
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
    return { play, pause, stop, seek, get frame() { return idx; } };
  }

  // ── Layer management ─────────────────────────────────────────────────────────

  clear(typeOrId) {
    this.#layers = this.#layers.filter(({ id, type, layer }) => {
      if (id === typeOrId || type === typeOrId) {
        this.#scene.remove(layer.mesh);
        layer.dispose();
        return false;
      }
      return true;
    });
    return this;
  }

  clearAll() {
    for (const { layer } of this.#layers) {
      this.#scene.remove(layer.mesh);
      layer.dispose();
    }
    this.#layers = [];
    for (const m of this.#geoJsonMeshes) {
      this.#scene.remove(m);
      if (m.geometry) m.geometry.dispose();
      if (m.material) m.material.dispose();
    }
    this.#geoJsonMeshes = [];
    this.clearMarkers();
    if (this.#labelsContainer) {
      this.#labelsContainer.replaceChildren();
    }
    this.#labels = [];
    return this;
  }

  dispose() {
    cancelAnimationFrame(this.#rafId);
    this.clearAll();
    this.#renderer.dispose();
    if (this.#labelsContainer && this.#labelsContainer.parentNode) {
      this.#labelsContainer.parentNode.removeChild(this.#labelsContainer);
    }
    if (this.#tooltipEl && this.#tooltipEl.parentNode) {
      this.#tooltipEl.parentNode.removeChild(this.#tooltipEl);
    }
  }

  get scene()       { return this.#scene; }
  get camera()      { return this.#camera; }
  get controls()    { return this.#controls; }
  get globeRadius() { return GLOBE_RADIUS; }
}

// ── Geometry Helpers ─────────────────────────────────────────────────────────

function latLngToXyz(lat, lng, r) {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return [
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta),
  ];
}

function latLngToVector3(lat, lng, r) {
  const [x, y, z] = latLngToXyz(lat, lng, r);
  return new THREE.Vector3(x, y, z);
}

function geojsonToPositions(geojson, r) {
  const positions = [];

  const addRing = (ring) => {
    for (let i = 0; i < ring.length - 1; i++) {
      const [lng1, lat1] = ring[i];
      const [lng2, lat2] = ring[i + 1];
      positions.push(...latLngToXyz(lat1, lng1, r));
      positions.push(...latLngToXyz(lat2, lng2, r));
    }
  };

  const addGeometry = (geom) => {
    if (!geom) return;
    if (geom.type === 'Polygon') {
      geom.coordinates.forEach(addRing);
    } else if (geom.type === 'MultiPolygon') {
      geom.coordinates.forEach(poly => poly.forEach(addRing));
    } else if (geom.type === 'LineString') {
      addRing(geom.coordinates);
    } else if (geom.type === 'MultiLineString') {
      geom.coordinates.forEach(addRing);
    }
  };

  if (geojson.type === 'FeatureCollection') {
    geojson.features.forEach(f => addGeometry(f.geometry));
  } else if (geojson.type === 'Feature') {
    addGeometry(geojson.geometry);
  } else {
    addGeometry(geojson);
  }

  return positions;
}
