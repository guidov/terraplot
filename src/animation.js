/**
 * The frame clock behind GeoSphere.animate() and GeoMap.animate(). It owns the
 * current frame, the timer and the listeners; the map supplies `render(i)`.
 */

/**
 * Normalise animate() input: an array of { lons, lats, field } frames, or the
 * compact { lons, lats, frames: [{ field, coord_value }] } form that
 * unpackFrames() and pyterraplot produce.
 */
export function normalizeFrames(frames) {
  if (Array.isArray(frames)) return { list: frames, lons: null, lats: null };
  return { list: frames.frames, lons: frames.lons, lats: frames.lats };
}

/**
 * @param {number} length                 number of frames
 * @param {(i: number) => void} render    draw frame i
 * @param {object} options
 *   interval  ms between frames (default 600)
 *   loop      wrap to the first frame after the last (default true)
 *   labels    label per frame, read by controls (default "Frame i")
 * @returns the animation handle: play(), pause(), toggle(), stop(), seek(i),
 *   subscribe(fn), and the read-only frame, length, playing and labels.
 */
export function createAnimation(length, render, { interval = 600, loop = true, labels = null } = {}) {
  if (!(length > 0)) throw new Error('terraplot: animate() needs at least one frame');
  let frame = -1;
  let timer = null;
  const listeners = new Set();
  const emit = () => { for (const fn of listeners) fn(handle); };

  const seek = (i) => {
    frame = Math.max(0, Math.min(length - 1, Math.round(i)));
    render(frame);
    emit();
  };
  const advance = () => {
    if (frame + 1 < length) seek(frame + 1);
    else if (loop) seek(0);
    else pause();
  };
  const play = () => {
    if (timer !== null) return;
    if (!loop && frame === length - 1) seek(0);
    timer = setInterval(advance, interval);
    emit();
  };
  const pause = () => {
    if (timer === null) return;
    clearInterval(timer);
    timer = null;
    emit();
  };

  const handle = {
    play,
    pause,
    toggle: () => (timer === null ? play() : pause()),
    /** Pause and rewind to the first frame. */
    stop: () => { pause(); seek(0); },
    seek,
    /** Call fn(handle) on every frame change and play/pause; returns an unsubscribe. */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    get frame() { return frame; },
    get length() { return length; },
    get playing() { return timer !== null; },
    get labels() { return labels ?? Array.from({ length }, (_, i) => `Frame ${i + 1}`); },
  };
  return handle;
}
