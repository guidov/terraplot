import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { FieldLayer } from './FieldLayer.js';
import { ContourLayer } from './ContourLayer.js';
import { FEATURE_URLS } from './features.js';

const GLOBE_RADIUS = 100;

const DEFAULTS = {
  globeTexture: 'https://unpkg.com/three-globe/example/img/earth-night.jpg',
  bumpTexture:  'https://unpkg.com/three-globe/example/img/earth-topology.png',
  background:   '#090912',
  autoRotate:   true,
  autoRotateSpeed: 0.5,
};

export class GeoSphere {
  #scene;
  #camera;
  #renderer;
  #controls;
  #layers = [];      // { id, type, layer }
  #featureLines = [];
  #rafId = null;
  #labels = [];
  #labelsContainer = null;

  constructor(container, options = {}) {
    const el = typeof container === 'string'
      ? document.querySelector(container)
      : container;
    if (!el) throw new Error('terraplot: container element not found');

    if (window.getComputedStyle && getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
    }

    this.#labelsContainer = document.createElement('div');
    Object.assign(this.#labelsContainer.style, {
      position: 'absolute',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: '5',
    });
    el.appendChild(this.#labelsContainer);

    const opts = { ...DEFAULTS, ...options };

    // Renderer
    this.#renderer = new THREE.WebGLRenderer({ antialias: true });
    this.#renderer.setPixelRatio(window.devicePixelRatio);
    this.#renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(this.#renderer.domElement);

    // Scene + background
    this.#scene = new THREE.Scene();
    this.#scene.background = new THREE.Color(opts.background);

    // Camera
    this.#camera = new THREE.PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.1, 50000);
    this.#camera.position.z = GLOBE_RADIUS * 2.5;

    // Lighting
    this.#scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 0.6);
    sun.position.set(300, 200, 300);
    this.#scene.add(sun);

    // Globe surface texture — plain image URL, named style, or hex color.
    let globeTex = opts.globeTexture;
    let bumpTex  = opts.bumpTexture;
    if (opts.earthSurface === 'satellite') {
      globeTex = 'https://unpkg.com/three-globe/example/img/earth-night.jpg';
      bumpTex  = 'https://unpkg.com/three-globe/example/img/earth-topology.png';
    } else if (opts.earthSurface === 'shaded_relief' || opts.earthSurface === 'stock') {
      globeTex = 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
      bumpTex  = 'https://unpkg.com/three-globe/example/img/earth-topology.png';
    } else if (opts.earthSurface === 'outline' || opts.earthSurface === 'none') {
      globeTex = '#0f172a';
      bumpTex  = 'none';
    } else if (opts.earthSurface &&
               (opts.earthSurface.startsWith('http') ||
                opts.earthSurface.startsWith('/') ||
                opts.earthSurface.startsWith('.'))) {
      globeTex = opts.earthSurface;
    }

    const loader = new THREE.TextureLoader();
    const globeGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 36);
    const materialOpts = {
      specular:   new THREE.Color(0x222222),
      shininess:  8,
    };
    if (globeTex && globeTex.startsWith('#')) {
      materialOpts.color = new THREE.Color(globeTex);
    } else if (globeTex && globeTex !== 'none') {
      materialOpts.map = loader.load(globeTex);
      if (bumpTex && bumpTex !== 'none') {
        materialOpts.bumpMap = loader.load(bumpTex);
        materialOpts.bumpScale = 0.5;
      }
    } else {
      materialOpts.color = new THREE.Color('#0b0f19');
    }
    const globeMat = new THREE.MeshPhongMaterial(materialOpts);
    this.#scene.add(new THREE.Mesh(globeGeo, globeMat));

    // Orbit controls
    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.autoRotate      = opts.autoRotate;
    this.#controls.autoRotateSpeed = opts.autoRotateSpeed;
    this.#controls.enableDamping   = true;
    this.#controls.dampingFactor   = 0.05;
    this.#controls.minDistance     = GLOBE_RADIUS * 1.15;
    this.#controls.maxDistance     = GLOBE_RADIUS * 6;

    // Resize
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      this.#camera.aspect = w / h;
      this.#camera.updateProjectionMatrix();
      this.#renderer.setSize(w, h);
      // Fat-line materials need the drawing-buffer size to size strokes in px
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

  // ── Camera ──────────────────────────────────────────────────────────────────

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
    this.#controls.update();
    return this;
  }

  setAutoRotate(enabled) {
    this.#controls.autoRotate = enabled;
    return this;
  }

  // ── Field layers ─────────────────────────────────────────────────────────────

  /**
   * Smooth gradient field — equivalent to ax.pcolormesh() in cartopy.
   * lons: 1D array  [-180 … 180]
   * lats: 1D array  [90 … -90] or [-90 … 90]
   * field: 2D array field[j][i] or flat TypedArray (row-major, lat-major)
   */
  pcolormesh(lons, lats, field, options = {}) {
    return this.#addField('pcolormesh', lons, lats, field, { ...options, levels: null });
  }

  /**
   * Discrete banded contour fill — equivalent to ax.contourf() in cartopy.
   * Same signature as pcolormesh; options.levels controls number of bands (default 12).
   */
  contourf(lons, lats, field, options = {}) {
    const levels = options.levels ?? 12;
    return this.#addField('contourf', lons, lats, field, { ...options, levels });
  }

  /**
   * Contour isolines — equivalent to ax.contour() in cartopy.
   * options.levels: number of levels or explicit threshold array (default 8)
   * options.cmap:   colormap for level colors (overrides options.color)
   * options.color:  single color for all lines (default '#ffffff')
   */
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

  /**
   * Add a geographic feature (coastlines, borders).
   * Equivalent to ax.add_feature(cartopy.feature.COASTLINES).
   *
   * options.color    stroke color
   * options.linewidth stroke width in pixels — values > 1 render as
   *                   screen-space "fat" lines (WebGL ignores width on thin lines)
   * options.opacity  0..1 (default 0.7)
   * options.altitude height above the globe surface as a fraction of the
   *                   radius (default 0.005)
   */
  addFeature(feature, options = {}) {
    const {
      color = '#ffffff', linewidth = 0.6, opacity = 0.7,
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
            const pos = latLngToXyz(lat, lng, GLOBE_RADIUS * (1 + altitude));
            const pos3d = new THREE.Vector3(...pos);

            const labelEl = document.createElement('div');
            labelEl.textContent = name;
            Object.assign(labelEl.style, {
              position: 'absolute',
              color: color,
              opacity: opacity,
              fontFamily: 'system-ui, sans-serif',
              fontSize: '10px',
              fontWeight: 'bold',
              pointerEvents: 'none',
              transform: 'translate(-50%, -100%)',
              whiteSpace: 'nowrap',
              textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
              display: 'none',
            });
            this.#labelsContainer.appendChild(labelEl);
            this.#labels.push({ pos3d, el: labelEl, name });
          });
          return;
        }

        const positions = geojsonToPositions(geojson, GLOBE_RADIUS * (1 + altitude));
        let mesh;
        if (linewidth > 1) {
          const geo = new LineSegmentsGeometry().setPositions(positions);
          const mat = new LineMaterial({
            color: new THREE.Color(color),
            transparent: opacity < 1,
            opacity,
            linewidth,          // pixels (worldUnits: false)
            dashed: false,
          });
          mat.resolution.set(this.#renderer.domElement.width, this.#renderer.domElement.height);
          mesh = new LineSegments2(geo, mat);
          mesh.computeLineDistances();
        } else {
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
          const mat = new THREE.LineBasicMaterial({
            color,
            opacity,
            transparent: opacity < 1,
            depthWrite: false,
          });
          mesh = new THREE.LineSegments(geo, mat);
        }
        // Feature lines are concentric with the (transparent) field layer, so
        // the default distance sort is an unstable tie that flips while
        // orbiting — pin them on top of the field explicitly.
        mesh.renderOrder = 10;
        mesh.frustumCulled = false;   // spans the whole sphere; bounds culling pops segments
        this.#scene.add(mesh);
        this.#featureLines.push(mesh);
      })
      .catch(e => console.warn('terraplot: failed to load feature', feature, e));

    return this;
  }

  // ── Animation ────────────────────────────────────────────────────────────────

  /**
   * Animate through an array of field frames — for S2S lead-time steps.
   *
   * frames: array of { lons, lats, field } objects
   *         OR compact format { lons, lats, frames: [{ field, coord_value }] }
   *         (the compact format is what pyterraplot.frames_compact() produces)
   *
   * options.type:         layer type to use — 'pcolormesh' | 'contourf' (default 'pcolormesh')
   * options.interval:     ms between frames (default 600)
   * options.loop:         loop back to start (default true)
   * options.layerOptions: passed to the plot call
   * options.onFrame:      callback(frameIndex, frameData) fired each step
   *
   * Returns { play, pause, stop, seek(i), frame }
   */
  animate(frames, options = {}) {
    const {
      type         = 'pcolormesh',
      interval     = 600,
      loop         = true,
      layerOptions = {},
      onFrame      = null,
    } = options;

    // Support compact format from pyterraplot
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
    return { play, pause, stop, seek, get frame() { return idx; } };
  }

  // ── Layer management ─────────────────────────────────────────────────────────

  /** Remove all layers of a given type ('pcolormesh', 'contourf', 'contour') or by id. */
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
  }

  // Expose for advanced Three.js usage
  get scene()       { return this.#scene; }
  get camera()      { return this.#camera; }
  get controls()    { return this.#controls; }
  get globeRadius() { return GLOBE_RADIUS; }
}

// ── GeoJSON → Three.js line geometry ─────────────────────────────────────────

function latLngToXyz(lat, lng, r) {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return [
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta),
  ];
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
