/**
 * Globe geometry shared by GeoSphere and its layers: lon/lat → scene
 * coordinates, and line meshes that honour a pixel line width.
 */
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

/** Scene position [x, y, z] of (lat, lng) on a sphere of radius r. */
export function latLngToXyz(lat, lng, r) {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return [
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta),
  ];
}

/**
 * Line segments on the globe. `positions` holds xyz pairs, one pair per
 * segment; `colors` holds rgb in 0–1 per vertex, else `color` paints them all.
 * WebGL draws every plain line one pixel wide, so a linewidth above 1 builds
 * screen-space fat lines; GeoSphere keeps their resolution in step with the
 * canvas size.
 */
export function lineMesh(positions, { color = '#ffffff', colors = null, linewidth = 1, opacity = 1, renderOrder = 0 }) {
  const transparent = opacity < 1;
  let mesh;
  if (linewidth > 1) {
    const geometry = new LineSegmentsGeometry().setPositions(positions);
    if (colors) geometry.setColors(colors);
    mesh = new LineSegments2(geometry, new LineMaterial({
      color: colors ? 0xffffff : new THREE.Color(color),
      vertexColors: Boolean(colors),
      linewidth, opacity, transparent, depthWrite: false,
    }));
    mesh.computeLineDistances();
  } else {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    if (colors) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    mesh = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
      color: colors ? 0xffffff : new THREE.Color(color),
      vertexColors: Boolean(colors),
      opacity, transparent, depthWrite: false,
    }));
  }
  mesh.renderOrder = renderOrder;
  return mesh;
}

/** Segment-pair positions for every ring and line of a GeoJSON object. */
export function geojsonToPositions(geojson, r) {
  const positions = [];
  const addLine = (coords) => {
    for (let i = 0; i < coords.length - 1; i++) {
      const [lng1, lat1] = coords[i];
      const [lng2, lat2] = coords[i + 1];
      positions.push(...latLngToXyz(lat1, lng1, r), ...latLngToXyz(lat2, lng2, r));
    }
  };
  const addGeometry = (geom) => {
    if (!geom) return;
    switch (geom.type) {
      case 'LineString':      addLine(geom.coordinates); break;
      case 'MultiLineString':
      case 'Polygon':         geom.coordinates.forEach(addLine); break;
      case 'MultiPolygon':    geom.coordinates.forEach(poly => poly.forEach(addLine)); break;
      case 'GeometryCollection': geom.geometries.forEach(addGeometry); break;
    }
  };
  if (geojson.type === 'FeatureCollection') geojson.features.forEach(f => addGeometry(f.geometry));
  else if (geojson.type === 'Feature') addGeometry(geojson.geometry);
  else addGeometry(geojson);
  return positions;
}
