# terraplot

**Cartopy-inspired scientific field visualization for 3D browser globes.**

Plot scalar fields, contours, and geographic features directly on a WebGL sphere — with an API that will feel familiar to anyone who has used cartopy + matplotlib.

```bash
npm install terraplot
```

> Three.js is a peer dependency: `npm install three`

---

## Quick start

```javascript
import { GeoSphere, Colormaps, Features } from 'terraplot';

const globe = new GeoSphere('#container', { autoRotate: true });

// Add country borders
globe.addFeature(Features.COASTLINES, { color: '#ffffff', opacity: 0.6 });

// Smooth gradient field (like ax.pcolormesh)
globe.pcolormesh(lons, lats, tempField, {
  cmap: Colormaps.RdYlBu_r,
  alpha: 0.65,
  vmin: -3,
  vmax: 3,
});

// Discrete banded fill (like ax.contourf)
globe.contourf(lons, lats, precipField, {
  cmap: Colormaps.YlGnBu,
  levels: 10,
  alpha: 0.7,
});
```

---

## Input format

```
lons  — 1D array, ascending:          [-180, -179, ..., 180]
lats  — 1D array, ascending or desc:  [90, 89, ..., -90]
field — 2D array field[j][i]
          j = latitude index (matches lats[j])
          i = longitude index (matches lons[i])
        or flat TypedArray (Float32Array) in row-major order
```

Regular lat/lon grids only in v0.1. Gaussian reduced grid and rotated-pole support coming in v0.2.

---

## API

### `new GeoSphere(container, options?)`

| Option | Default | Description |
|--------|---------|-------------|
| `globeTexture` | earth-night.jpg | URL for globe surface texture |
| `bumpTexture` | earth-topology.png | URL for bump map |
| `background` | `'#090912'` | Background color |
| `autoRotate` | `true` | Auto-spin the globe |
| `autoRotateSpeed` | `0.5` | Spin speed |

### `.pcolormesh(lons, lats, field, options?)`

Smooth per-pixel field mapping.

| Option | Default | Description |
|--------|---------|-------------|
| `cmap` | `'viridis'` | Colormap function or name string |
| `alpha` | `0.7` | Opacity 0–1 |
| `vmin` | auto | Colorscale minimum |
| `vmax` | auto | Colorscale maximum |
| `scale` | `'linear'` | `'log'`, `'symlog'`, `'power'` or `'sqrt'` (with `power`, `linthresh`) |
| `zorder` | `0` | Layer stacking order |

Missing values (NaN, or `null` in JSON payloads) stay transparent.
Returns a layer `id` string.

### `.contourf(lons, lats, field, options?)`

Same as `pcolormesh` but filled in discrete bands. `levels` is a band count
(default 12) or an array of band edges. A count on a linear scale picks round
edges — at most that many bands, as matplotlib's `MaxNLocator` does — and the
bands spread across the whole colormap.

### `.animate(frames, options?)`

Steps through frames — an array of `{ lons, lats, field }`, or the compact
`{ lons, lats, frames: [{ field, coord_value }] }` that `unpackFrames()` returns.

| Option | Default | Description |
|--------|---------|-------------|
| `type` | `'pcolormesh'` | `'pcolormesh'`, `'contourf'` or `'contour'` |
| `interval` | `600` | ms between frames |
| `loop` | `true` | Wrap around after the last frame |
| `autoplay` | `true` | Start playing at once |
| `layerOptions` | `{}` | Passed to the layer, as for `pcolormesh()` |
| `onFrame` | — | `(index, frame) => …` after each frame is shown |
| `labels` | `coord_value`s | Label per frame, shown by `AnimationControls` |
| `cache` | `64` | Globe only: built frames kept for the next loop (about 2 MB each) |

Returns a handle: `play()`, `pause()`, `toggle()`, `stop()` (pause and rewind),
`seek(i)`, `subscribe(fn)`, and read-only `frame`, `length`, `playing`, `labels`
and `id` (the animation's layer, for `clear(id)`).

```javascript
import { AnimationControls } from 'terraplot';

const anim = globe.animate(await unpackFrames(blob), { type: 'contourf' });
new AnimationControls('#controls', anim, { label: 'Forecast time' });
```

`AnimationControls` adds a play/pause button, a keyboard-operable time slider
that announces each frame's label, and a readout. It starts paused for users
who prefer reduced motion.

### `.addFeature(feature, options?)`

```javascript
import { Features } from 'terraplot';
globe.addFeature(Features.COASTLINES, { color: '#aaa', opacity: 0.7, linewidth: 2, scale: '50m' });
globe.addFeature(Features.BORDERS,    { color: '#555', opacity: 0.5 });
```

A `linewidth` above 1 draws screen-space thick lines; `scale` picks the
Natural Earth tier (`'110m'`, `'50m'`, `'10m'`).

### `.clear(typeOrId)` / `.clearAll()`

Remove layers by type (`'pcolormesh'`, `'contourf'`) or by the id returned from the plot call.

### `.setAutoRotate(bool)`

### `.setPointOfView({ lat, lng, altitude })`

### `.dispose()`

---

## GeoMap — the 2D cartographic API

`GeoMap` renders the same fields onto a flat projection instead of a globe, and
carries the cartopy-style surface: projections, features, gridlines, and
point/line/text overlays.

```javascript
import { GeoMap, Features } from 'terraplot';

const map = new GeoMap('#map', {
  projection: 'robinson',
  center:     [-100, 0],
  parallels:  [33, 45],       // conic projections
  extent:     [-141, -52, 41, 84],
});

map.contourf(lons, lats, field, { levels: 16, cmap: 'RdBu_r' });
map.addFeature('land', { scale: '50m' });
map.gridlines({ xstep: 30, ystep: 30, drawLabels: true, linestyle: '--' });
```

### Projections

52 projections, resolved by name (case- and separator-insensitive). Import
`PROJECTION_NAMES` for the full list.

| Family | Names |
|--------|-------|
| Cylindrical | `equirectangular`/`platecarree`, `mercator`, `transverseMercator`, `miller`, `cylindricalEqualArea` |
| Pseudocylindrical | `robinson`, `mollweide`, `sinusoidal`, `equalEarth`, `naturalEarth1`, `naturalEarth2`, `eckert1`–`eckert6` |
| Azimuthal | `orthographic`, `stereographic`, `azimuthalEqualArea`, `azimuthalEquidistant`, `gnomonic`, `nearsidePerspective` |
| Conic | `conicEqualArea`/`albers`, `conicConformal`/`lambertConformal`, `conicEquidistant` |
| Other | `aitoff`, `hammer`, `winkelTripel`, `bonne`, `polyconic`, `lagrange`, `vanDerGrinten`, `times` |
| Interrupted | `interruptedGoodeHomolosine`, `interruptedMollweide`, `interruptedSinusoidal`, `interruptedBoggs` |

An unknown name throws before anything is drawn. Constructor options `parallels`, `clipAngle`, `distance`, `tilt`
and `precision` are applied to whichever projections support them.

### `.gridlines(options?)`

Draws a graticule, replacing the constructor's default grid.

```javascript
map.gridlines({
  xlocs: [-120, -60, 0, 60, 120],   // or xstep: 30
  ylocs: [-60, -30, 0, 30, 60],     // or ystep: 30
  color: 'rgba(255,255,255,0.25)', linewidth: 0.6,
  linestyle: '--',                  // '-', '--', ':', '-.', or an SVG dasharray
  drawLabels: true, dms: false,
});
```

Labels are placed where each line meets the visible edge, so they follow curved
projections and regional extents.

### `.plot(coords, options?)`

```javascript
map.plot([[-123, 49], [140, 36]], { color: '#38bdf8', linewidth: 2,
                                    geodesic: true });   // great circle
```

Options: `color`, `linewidth`, `linestyle`, `opacity`, `fill`, `closed`,
`geodesic`, `marker`, `markerSize`.

### `.scatter(lons, lats, options?)`

```javascript
map.scatter(lons, lats, { values: temps, cmap: 'plasma', size: 6,
                          edgeColor: '#000', marker: 'o' });
```

Markers: `o`, `s`, `^`, `v`, `*`, `x`, `+`. Colour by `values` + `cmap`, or set
a flat `color`; `size` or per-point `sizes`.

### `.text(lon, lat, string, options?)`

Options: `color`, `fontSize`, `fontWeight`, `anchor`, `baseline`, `rotation`,
`dx`, `dy`, `outline`.

### `.barbs(lons, lats, u, v, options?)`

Wind barbs in the standard meteorological convention — the staff points upwind,
with a pennant per 50, a full barb per 10 and a half barb per 5, in the units of
`u`/`v`. Calm draws an open circle.

Options: `length`, `density`, `color`, `cmap`, `linewidth`, `flip`, and the
`pennant`/`full`/`half` thresholds.

### `.addGeoJSON(geojson, options?)`

Renders arbitrary GeoJSON through the projection. Options: `color`, `fill`,
`linewidth`, `linestyle`, `opacity`.

### `.addFeature(type, options?)`

`coastlines`, `borders`, `states`, `rivers`, `lakes`, `land`, `ocean`, `cities`,
fetched from Natural Earth at `scale: '110m' | '50m' | '10m'`. Areal features
(`land`, `ocean`, `lakes`) fill by default and are inserted beneath the field
layers so data stays visible on top.

### `.setExtent([lon0, lon1, lat0, lat1])`

Refits the projection to a bounding box and re-renders every layer, including
gridlines and overlays.

---

## Colormaps

```javascript
import { Colormaps } from 'terraplot';

Colormaps.viridis       // perceptually uniform
Colormaps.plasma
Colormaps.RdYlBu_r      // warm=red, cold=blue — standard temp anomaly
Colormaps.RdBu_r
Colormaps.YlGnBu        // precipitation
Colormaps.BuPu
Colormaps.OrRd
Colormaps.Blues
// ... and more
```

Colormaps are plain functions `(t: 0–1) => [r, g, b]` — pass your own for full control.

---

## Roadmap

| Version | Features |
|---------|----------|
| v0.1 | `pcolormesh`, `contourf`, coastlines/borders, colormaps |
| v0.2 | `contour` isolines, Gaussian reduced grid input, local GeoJSON |
| v0.3 | Full 2D projection registry (52 via d3-geo + d3-geo-projection), `gridlines`, `plot`, `scatter`, `text`, `barbs`, `addGeoJSON`, Natural Earth resolution tiers, areal features |
| v0.4 | Shared colour scales (log/symlog/power/sqrt) for fields and colorbars, value-placed colorbar ticks and banded colorbars, animation handle with `AnimationControls`, cached globe animation frames |
| v1.0 | WebGL shader-based rendering |

---

## License

MIT © Guido Vettoretti
