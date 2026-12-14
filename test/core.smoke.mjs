/**
 * Smoke test for the shared pieces: colour scales, tick formatting, the
 * Colorbar widget, the animation clock and its playback controls.
 */
import assert from 'node:assert/strict';
import { check, finish } from './dom.mjs';

const { makeNorm, levelThresholds, bandEdges, bandColor, bandIndex } = await import('../src/norm.js');
const { makeFormatter, niceTicks, logTicks, formatLat, formatLon } = await import('../src/format.js');
const { flattenField, fieldExtent, resolveRange, isCyclic } = await import('../src/grid.js');
const { Colorbar } = await import('../src/Colorbar.js');
const { createAnimation } = await import('../src/animation.js');
const { AnimationControls } = await import('../src/AnimationControls.js');

console.log('\n── colour scales ──');

await check('linear norm maps the range onto 0…1', () => {
  const n = makeNorm({ vmin: 480, vmax: 600 });
  assert.equal(n.norm(480), 0);
  assert.equal(n.norm(540), 0.5);
  assert.equal(n.inv(1), 600);
});

await check('log norm spaces band edges by decade', () => {
  const n = makeNorm({ vmin: 1, vmax: 1000, scale: 'log' });
  assert.ok(Math.abs(n.norm(10) - 1 / 3) < 1e-12);
  levelThresholds(3, n).forEach((t, k) => assert.ok(Math.abs(t - [10, 100][k]) < 1e-9));
});

await check('integer levels on a linear scale give round thresholds', () => {
  const n = makeNorm({ vmin: -7.9, vmax: 38 });
  assert.deepEqual(levelThresholds(10, n), [-5, 0, 5, 10, 15, 20, 25, 30, 35]);
  assert.deepEqual(bandEdges(10, n), [-10, -5, 0, 5, 10, 15, 20, 25, 30, 35, 40]);
  assert.deepEqual(levelThresholds(12, makeNorm({ vmin: 0, vmax: 1 })),
    [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]);
  assert.deepEqual(levelThresholds(6, makeNorm({ vmin: 480, vmax: 600 })), [500, 520, 540, 560, 580]);
});

await check('explicit level arrays pass through', () => {
  const n = makeNorm({ vmin: 0, vmax: 50 });
  assert.deepEqual(levelThresholds([0, 1, 2, 5], n), [0, 1, 2, 5]);
  assert.deepEqual(bandEdges([0, 1, 2, 5], n), [0, 1, 2, 5, 50]);
});

await check('log norm refuses a range that reaches zero', () => {
  assert.throws(() => makeNorm({ vmin: 0, vmax: 10, scale: 'log' }), /log scale/);
});

await check('bands span the whole colormap and band lookup counts edges', () => {
  const fn = t => [Math.round(t * 255), 0, 0];
  assert.deepEqual(bandColor(fn, 0, 5), [0, 0, 0]);
  assert.deepEqual(bandColor(fn, 4, 5), [255, 0, 0]);
  assert.equal(bandIndex([10, 20], 5), 0);
  assert.equal(bandIndex([10, 20], 10), 1);
  assert.equal(bandIndex([10, 20], 25), 2);
});

console.log('\n── grids ──');

await check('flattenField reads nested JSON nulls as NaN', () => {
  const flat = flattenField([[1, null], [undefined, 4]], 2, 2);
  assert.ok(Number.isNaN(flat[1]) && Number.isNaN(flat[2]));
  assert.equal(flat[3], 4);
});

await check('one-sided ranges keep the given end', () => {
  assert.deepEqual(resolveRange(new Float32Array([2, 8]), 0, null), [0, 8]);
  assert.deepEqual(fieldExtent([[5, 5]]), [4, 6]);
});

await check('isCyclic spots wrapped global grids only', () => {
  assert.ok(isCyclic(Array.from({ length: 360 }, (_, i) => -179 + i)));
  assert.ok(!isCyclic([-130, -120, -110, -100, -90]));
});

console.log('\n── formatting ──');

await check('nice ticks fall on round values', () => {
  assert.deepEqual(niceTicks(0, 70, 5), [0, 20, 40, 60]);
  assert.deepEqual(niceTicks(480, 600, 6), [480, 500, 520, 540, 560, 580, 600]);
  assert.deepEqual(logTicks(0.1, 100), [0.1, 1, 10, 100]);
});

await check('format specs', () => {
  assert.equal(makeFormatter('.0f')(70), '70');
  assert.equal(makeFormatter('.1f')(-0.04), '0.0');
  assert.equal(makeFormatter('d')(1013.4), '1013');
  assert.equal(makeFormatter('.0%')(0.25), '25%');
  assert.equal(makeFormatter(null, 2.5)(7.5), '7.5');
  assert.equal(makeFormatter(null, 10)(-20), '−20');
  assert.throws(() => makeFormatter('%Y'), /unsupported format/);
});

await check('coordinates carry their hemisphere', () => {
  assert.equal(formatLat(-33.5), '33.5°S');
  assert.equal(formatLon(-75), '75°W');
  assert.equal(formatLon(190), '170°W');
});

console.log('\n── Colorbar ──');

await check('ticks sit at their values, not evenly spaced', () => {
  const host = document.createElement('div');
  new Colorbar(host, { cmap: 'viridis', vmin: 0, vmax: 100, ticks: [0, 10, 100], position: null });
  const spans = [...host.querySelectorAll('.tp-colorbar-ticks > span')];
  assert.deepEqual(spans.map(s => s.textContent), ['0', '10', '100']);
  assert.deepEqual(spans.map(s => s.style.left), ['0%', '10%', '100%']);
});

await check('default ticks are round and need no trailing ".0"', () => {
  const host = document.createElement('div');
  new Colorbar(host, { cmap: 'turbo', vmin: 0, vmax: 70, position: null });
  const labels = [...host.querySelectorAll('.tp-colorbar-ticks > span')].map(s => s.textContent);
  assert.deepEqual(labels, ['0', '20', '40', '60']);
});

await check('a log bar places decades evenly', () => {
  const host = document.createElement('div');
  new Colorbar(host, { cmap: 'viridis', vmin: 1, vmax: 100, scale: 'log', orientation: 'vertical', position: null });
  const spans = [...host.querySelectorAll('.tp-colorbar-ticks > span')];
  assert.deepEqual(spans.map(s => s.textContent), ['1', '10', '100']);
  assert.deepEqual(spans.map(s => s.style.bottom), ['0%', '50%', '100%']);
});

await check('a banded bar labels its band edges', () => {
  const host = document.createElement('div');
  new Colorbar(host, { cmap: 'viridis', vmin: 0, vmax: 40, levels: 4, format: '.0f', position: null });
  const labels = [...host.querySelectorAll('.tp-colorbar-ticks > span')].map(s => s.textContent);
  assert.deepEqual(labels, ['0', '10', '20', '30', '40']);
});

await check('a banded bar widens its ends to whole bands', () => {
  const host = document.createElement('div');
  new Colorbar(host, { cmap: 'viridis', vmin: -7.9, vmax: 38, levels: 10, position: null });
  const labels = [...host.querySelectorAll('.tp-colorbar-ticks > span')].map(s => s.textContent);
  assert.deepEqual(labels, ['−10', '0', '10', '20', '30', '40']);
});

await check('uneven edges get equal room on a uniform bar', () => {
  const host = document.createElement('div');
  new Colorbar(host, { cmap: 'YlGnBu', vmin: 0, vmax: 50, levels: [0, 1, 2, 5, 10, 20, 35], position: null });
  const spans = [...host.querySelectorAll('.tp-colorbar-ticks > span')];
  assert.deepEqual(spans.map(s => s.textContent), ['0', '1', '2', '5', '10', '20', '35', '50']);
  assert.deepEqual(spans.map(s => parseFloat(s.style.left).toFixed(2)),
    ['0.00', '14.29', '28.57', '42.86', '57.14', '71.43', '85.71', '100.00']);
});

await check('a proportional bar sizes bands by value', () => {
  const host = document.createElement('div');
  new Colorbar(host, { cmap: 'YlGnBu', vmin: 0, vmax: 50, levels: [0, 10, 25], spacing: 'proportional', position: null });
  const spans = [...host.querySelectorAll('.tp-colorbar-ticks > span')];
  assert.deepEqual(spans.map(s => s.style.left), ['0%', '20%', '50%', '100%']);
});

console.log('\n── animation ──');

await check('the clock starts at frame 0 and steps in order', async () => {
  const shown = [];
  const anim = createAnimation(3, i => shown.push(i), { interval: 5 });
  anim.seek(0);
  anim.play();
  await new Promise(r => setTimeout(r, 40));
  anim.pause();
  assert.deepEqual(shown.slice(0, 4), [0, 1, 2, 0]);
  assert.equal(anim.playing, false);
});

await check('a non-looping animation stops on its last frame', async () => {
  const anim = createAnimation(2, () => {}, { interval: 5, loop: false });
  anim.seek(0);
  anim.play();
  await new Promise(r => setTimeout(r, 30));
  assert.equal(anim.frame, 1);
  assert.equal(anim.playing, false);
});

await check('controls follow and drive the animation', () => {
  const anim = createAnimation(3, () => {}, { labels: ['Mon', 'Tue', 'Wed'] });
  anim.seek(0);
  const host = document.createElement('div');
  new AnimationControls(host, anim, { position: null });
  const button = host.querySelector('button');
  const slider = host.querySelector('input[type=range]');
  assert.equal(slider.getAttribute('aria-label'), 'Forecast time');
  assert.equal(button.textContent, 'Play');
  button.click();
  assert.equal(anim.playing, true);
  assert.equal(button.textContent, 'Pause');
  slider.value = '2';
  slider.dispatchEvent(new window.Event('input'));
  assert.equal(anim.playing, false);
  assert.equal(anim.frame, 2);
  assert.equal(slider.getAttribute('aria-valuetext'), 'Wed');
  assert.equal(host.querySelector('.tp-anim-readout').textContent, 'Wed');
});

finish();
