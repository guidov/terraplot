/**
 * Headless smoke test for the GeoMap 2D API: projections, gridlines,
 * plot/scatter/text/geojson/barbs overlays, field layers and animation.
 */
import assert from 'node:assert/strict';
import { check, finish } from './dom.mjs';

const { GeoMap, PROJECTION_NAMES } = await import('../src/GeoMap.js');

const el = document.getElementById('map');

console.log(`\n── every projection constructs (${PROJECTION_NAMES.length}) ──`);
for (const name of PROJECTION_NAMES) {
  check(name, () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const m = new GeoMap(host, { projection: name, graticule: false, interactive: false });
    const p = m._proj([10, 20]);
    assert.ok(Array.isArray(p) && p.every(Number.isFinite),
      `projection returned ${JSON.stringify(p)}`);
    m.dispose();
  });
}

console.log('\n── overlay primitives ──');
const map = new GeoMap(el, { projection: 'robinson', interactive: false, graticule: true });

check('gridlines() draws meridians and parallels', () => {
  map.gridlines({ xstep: 30, ystep: 30 });
  const paths = map._gridlines.svgGroup.querySelectorAll('path');
  assert.ok(paths.length >= 18, `only ${paths.length} gridline paths`);
  assert.ok([...paths].every(p => p.getAttribute('d')), 'a gridline has an empty path');
});

check('gridlines(drawLabels) emits edge labels', () => {
  map.gridlines({ xstep: 60, ystep: 30, drawLabels: true });
  const texts = [...map._gridlines.svgGroup.querySelectorAll('text')];
  assert.ok(texts.length > 0, 'no labels rendered');
  const contents = texts.map(t => t.textContent);
  assert.ok(contents.some(t => /[NS]$/.test(t)), `no N/S labels in ${contents}`);
  assert.ok(contents.some(t => /[EW]$/.test(t)), `no E/W labels in ${contents}`);
});

check('gridlines() replaces the default graticule', () => {
  assert.equal(map._gratEl, null, 'default graticule still present');
});

check('plot() renders a path with dash styling', () => {
  const id = map.plot([[-140, 30], [-100, 60], [-60, 45]],
                      { color: '#f00', linestyle: '--', linewidth: 2 });
  const gl = map._geoLayers.find(g => g.id === id);
  const path = gl.svgGroup.querySelector('path');
  assert.ok(path.getAttribute('d').length > 0, 'empty path');
  assert.equal(path.getAttribute('stroke'), '#f00');
  assert.equal(path.getAttribute('stroke-dasharray'), '6,4');
});

check('plot(geodesic) densifies the line', () => {
  const straight = map.plot([[-170, 20], [170, 20]], {});
  const geo      = map.plot([[-170, 20], [170, 20]], { geodesic: true });
  const dOf = id => map._geoLayers.find(g => g.id === id)
                       .svgGroup.querySelector('path').getAttribute('d');
  assert.ok(dOf(geo).length > dOf(straight).length,
    'geodesic path is not denser than the straight one');
});

check('scatter() places one marker per point', () => {
  const id = map.scatter([-95, -75, -60], [45, 20, 10],
                         { values: [1, 5, 9], cmap: 'plasma', size: 6 });
  const gl = map._geoLayers.find(g => g.id === id);
  assert.equal(gl.svgGroup.querySelectorAll('circle').length, 3);
  const fills = [...gl.svgGroup.querySelectorAll('circle')].map(c => c.getAttribute('fill'));
  assert.equal(new Set(fills).size, 3, `cmap gave duplicate colours: ${fills}`);
});

check('scatter() marker shapes', () => {
  for (const [mk, tag] of [['s', 'rect'], ['^', 'polygon'], ['*', 'polygon'], ['x', 'path']]) {
    const id = map.scatter([0], [0], { marker: mk });
    const gl = map._geoLayers.find(g => g.id === id);
    assert.ok(gl.svgGroup.querySelector(tag), `marker '${mk}' did not produce <${tag}>`);
  }
});

check('text() renders the string', () => {
  const id = map.text(-100, 70, 'Canada', { fontSize: 14 });
  const gl = map._geoLayers.find(g => g.id === id);
  const t = gl.svgGroup.querySelector('text');
  assert.equal(t.textContent, 'Canada');
  assert.equal(t.getAttribute('font-size'), '14');
});

check('addGeoJSON() renders a filled polygon', () => {
  const id = map.addGeoJSON({
    type: 'Polygon',
    coordinates: [[[-10, -10], [10, -10], [10, 10], [-10, 10], [-10, -10]]],
  }, { fill: 'rgba(255,0,0,0.3)', color: '#f00' });
  const gl = map._geoLayers.find(g => g.id === id);
  const path = gl.svgGroup.querySelector('path');
  assert.ok(path.getAttribute('d').length > 0);
  assert.equal(path.getAttribute('fill'), 'rgba(255,0,0,0.3)');
});

check('barbs() decomposes speed into pennants and barbs', () => {
  const lons = [-100, -90], lats = [40, 50];
  // 65 kt = one pennant (50) + one full barb (10) + one half barb (5)
  const u = [[65, 65], [65, 65]], v = [[0, 0], [0, 0]];
  const id = map.barbs(lons, lats, u, v, { density: 1, length: 12 });
  const gl = map._geoLayers.find(g => g.id === id);
  assert.equal(gl.svgGroup.querySelectorAll('polygon').length, 4, 'expected 1 pennant per point');
  assert.equal(gl.svgGroup.querySelectorAll('path').length, 4, 'expected 1 staff path per point');
});

check('barbs() draws calm as an open circle', () => {
  const id = map.barbs([-100], [40], [[0]], [[0]], { density: 1 });
  const gl = map._geoLayers.find(g => g.id === id);
  const c = gl.svgGroup.querySelector('circle');
  assert.ok(c, 'no calm circle');
  assert.equal(c.getAttribute('fill'), 'none');
});

check('filled areal features render beneath the field canvas', async () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const m = new GeoMap(host, { projection: 'robinson', interactive: false });
  m.addFeature('land');
  m.addFeature('coastlines');
  const land  = m._featureGroups.find(f => f.type === 'land');
  const coast = m._featureGroups.find(f => f.type === 'coastlines');
  // Land fills, so it must sit in the sphere layer under the canvas; coastlines
  // are line work and belong on top.
  assert.equal(land.svgGroup.parentNode, m._sphereSvg, 'filled land is not under the canvas');
  assert.equal(coast.svgGroup.parentNode, m._svg, 'coastlines are not on top');
  m.dispose();
});

check('contourf still inserts cleanly when a filled feature exists', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const m = new GeoMap(host, { projection: 'mercator', interactive: false });
  m.addFeature('land');                       // lands in _sphereSvg
  // _insertFieldGroup must not try to insertBefore a node outside _svg.
  m.contourf([0, 10, 20], [0, 10, 20],
             [[1, 2, 3], [4, 5, 6], [7, 8, 9]], { levels: 3 });
  m.dispose();
});

check('setExtent() re-renders overlays through the new projection', () => {
  const before = map._geoLayers[0].svgGroup.querySelector('path').getAttribute('d');
  map.setExtent([-150, -50, 20, 70]);
  const after = map._geoLayers[0].svgGroup.querySelector('path').getAttribute('d');
  assert.notEqual(before, after, 'overlay did not follow the extent change');
  const grid = map._gridlines.svgGroup.querySelectorAll('path').length;
  assert.ok(grid > 0, 'gridlines vanished after setExtent');
});

check('conic projections receive standard parallels', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const m = new GeoMap(host, { projection: 'lambertconformal', parallels: [33, 45],
                               interactive: false });
  assert.deepEqual(m._proj.parallels(), [33, 45]);
  assert.ok(m.isConic && !m.isAzimuthal);
  m.dispose();
});

check('satellite projection receives a distance', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const m = new GeoMap(host, { projection: 'nearsideperspective', distance: 6.6,
                               interactive: false });
  assert.ok(Math.abs(m._proj.distance() - 6.6) < 1e-9);
  m.dispose();
});

check('unknown projection throws before touching the container', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  assert.throws(() => new GeoMap(host, { projection: 'not-a-projection', interactive: false }),
                /unknown projection "not-a-projection"/);
  assert.equal(host.children.length, 0, 'a failed construction left DOM behind');
});

check('contourf with explicit edges bands values like the globe', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const m = new GeoMap(host, { projection: 'mercator', interactive: false });
  m.contourf([0, 10, 20], [0, 10, 20], [[0, 5, 9], [11, 15, 19], [21, 25, 29]],
             { levels: [10, 20], cmap: 'viridis' });
  const { colorAt } = m._layers.at(-1).raster;
  const color = v => { const out = [0, 0, 0]; colorAt(v, out); return out.join(','); };
  assert.equal(color(3), color(9), 'values in one band differ');
  assert.notEqual(color(9), color(11), 'band edge at 10 not honoured');
  assert.notEqual(color(19), color(21), 'band edge at 20 not honoured');
  m.dispose();
});

check('JSON nulls are gaps, not zeros', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const m = new GeoMap(host, { projection: 'platecarree', interactive: false });
  m.pcolormesh([0, 10], [0, 10], [[1, null], [3, 4]]);
  assert.ok(Number.isNaN(m._layers.at(-1).raster.grid.sample(10, 0)));
  assert.equal(m._layers.at(-1).raster.grid.sample(0, 10), 3);
  m.dispose();
});

check('animate() starts on frame 0 and replaces only its own layer', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const m = new GeoMap(host, { projection: 'platecarree', interactive: false });
  const lons = [0, 10, 20], lats = [0, 10, 20];
  const grid = k => [[k, k + 1, k + 2], [k + 1, k + 2, k + 3], [k + 2, k + 3, k + 4]];
  const staticId = m.contour(lons, lats, grid(0), { levels: 3 });
  const seen = [];
  const anim = m.animate({ lons, lats, frames: [0, 1, 2].map(k => ({ field: grid(k), coord_value: `T+${k}` })) },
                         { type: 'contour', autoplay: false, onFrame: i => seen.push(i) });
  assert.deepEqual(seen, [0]);
  assert.equal(anim.frame, 0);
  assert.deepEqual(anim.labels, ['T+0', 'T+1', 'T+2']);
  anim.seek(2);
  assert.ok(m._layers.some(l => l.id === staticId), 'the static contour layer was cleared');
  assert.equal(m._layers.filter(l => l.type === 'contour').length, 2);
  m.clear(anim.id);
  assert.deepEqual(m._layers.map(l => l.id), [staticId]);
  m.dispose();
});

check('quiver keeps true headings at high latitude', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  // Mercator is conformal: a north-east wind must draw at 45° on screen.
  const m = new GeoMap(host, { projection: 'mercator', interactive: false });
  m.quiver([10], [60], [[1]], [[1]], { density: 1, scale: 20 });
  const line = m._layers.at(-1).svgGroup.querySelector('line');
  const dx = line.getAttribute('x2') - line.getAttribute('x1');
  const dy = line.getAttribute('y2') - line.getAttribute('y1');
  const degrees = Math.atan2(-dy, dx) * 180 / Math.PI;
  assert.ok(Math.abs(degrees - 45) < 0.5, `arrow drawn at ${degrees.toFixed(1)}°`);
  m.dispose();
});

check('dispose() clears the new overlay groups', () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const m = new GeoMap(host, { projection: 'mercator', interactive: false });
  m.gridlines({});
  m.plot([[0, 0], [10, 10]], {});
  m.dispose();
  assert.equal(m._geoLayers.length, 0);
  assert.equal(m._gridlines, null);
});

finish();
