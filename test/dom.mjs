/**
 * jsdom globals for the smoke tests. jsdom has no canvas, layout engine,
 * ResizeObserver or matchMedia, so each is stubbed just far enough for the
 * widgets to construct; everything under test is DOM and SVG, which jsdom
 * implements properly.
 */
import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><div id="map" style="width:800px;height:400px"></div>');

global.window = window;
global.document = window.document;
global.getComputedStyle = window.getComputedStyle.bind(window);
global.Image = window.Image;
global.fetch = async () => ({ ok: true, json: async () => ({ type: 'FeatureCollection', features: [] }) });
global.ResizeObserver = class { observe() {} disconnect() {} };
global.AbortController = window.AbortController;   // listeners must get jsdom's AbortSignal
global.matchMedia = () => ({ matches: false });

// jsdom returns null for getContext('2d'); hand back a no-op recorder instead.
window.HTMLCanvasElement.prototype.getContext = () => ({
  clearRect() {}, putImageData() {}, drawImage() {}, fillRect() {},
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
});
// jsdom has no layout engine, so every element measures 0×0.
window.Element.prototype.getBoundingClientRect = function () {
  return { width: 800, height: 400, top: 0, left: 0, right: 800, bottom: 400, x: 0, y: 0 };
};

let failures = 0;

/** Run one named check, printing ok/FAIL; failures set the exit code. */
export async function check(name, fn) {
  try { await fn(); console.log(`  ok   ${name}`); }
  catch (e) { failures++; console.log(`  FAIL ${name}\n       ${e.message}`); }
}

export function finish() {
  console.log(failures ? `\n${failures} check(s) failed\n` : '\nall checks passed\n');
  process.exit(failures ? 1 : 0);
}
