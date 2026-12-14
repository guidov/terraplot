# GeoMap — the 2D cartographic API

`GeoMap` renders the same fields onto a flat projection, and carries the
cartopy-style surface: projections, features, gridlines, and point/line/text
overlays.

```javascript
import { GeoMap } from 'terraplot';

const map = new GeoMap('#map', {
  projection: 'robinson',
  center:     [-100, 0],
  parallels:  [33, 45],              // conic projections
  extent:     [-141, -52, 41, 84],   // [lon0, lon1, lat0, lat1]
});
```

## Constructor options

| Option | Default | Meaning |
|---|---|---|
| `projection` | `'equirectangular'` | see [Projections](projections.md) |
| `center` | `[0, 0]` | `[lon, lat]` to centre on |
| `rotate` | `null` | explicit d3 `[λ, φ, γ]`, overrides `center` |
| `extent` | `null` | regional bounding box |
| `graticule` | `true` | built-in 10° grid; `gridlines()` replaces it |
| `background` | `'#090912'` | sphere fill |
| `tooltip` | `true` | hover readout of lat/lon/value |
| `interactive` | `true` | drag to pan, scroll to zoom |
| `parallels`, `clipAngle`, `distance`, `tilt`, `precision` | — | applied to projections that support them |

## `.gridlines(options?)`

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

## `.plot(coords, options?)`

```javascript
map.plot([[-123, 49], [140, 36]], { color: '#38bdf8', linewidth: 2,
                                    geodesic: true });   // great circle
```

Options: `color`, `linewidth`, `linestyle`, `opacity`, `fill`, `closed`,
`geodesic`, `marker`, `markerSize`.

## `.scatter(lons, lats, options?)`

```javascript
map.scatter(lons, lats, { values: temps, cmap: 'plasma', size: 6,
                          edgeColor: '#000', marker: 'o' });
```

Markers: `o`, `s`, `^`, `v`, `*`, `x`, `+`. Colour by `values` + `cmap`, or set a
flat `color`; `size` or per-point `sizes`.

## `.text(lon, lat, string, options?)`

Options: `color`, `fontSize`, `fontWeight`, `anchor`, `baseline`, `rotation`,
`dx`, `dy`, `outline`.

## `.quiver(lons, lats, u, v, options?)`

Vector arrows. Options: `density`, `scale`, `color`, `cmap`, `linewidth`,
`headSize`, `vmin`, `vmax`.

## `.barbs(lons, lats, u, v, options?)`

Wind barbs in the standard meteorological convention — the staff points upwind,
with a pennant per 50, a full barb per 10 and a half barb per 5, in the units of
`u`/`v`. Calm draws an open circle.

Options: `length`, `density`, `color`, `cmap`, `linewidth`, `flip` (southern
hemisphere barb side), and the `pennant`/`full`/`half` thresholds.

## `.addGeoJSON(geojson, options?)`

Renders arbitrary GeoJSON through the projection. Options: `color`, `fill`,
`linewidth`, `linestyle`, `opacity`.

## `.addFeature(type, options?)`

`coastlines`, `borders`, `states`, `rivers`, `lakes`, `land`, `ocean`, `cities`,
fetched from Natural Earth at `scale: '110m' | '50m' | '10m'`.

!!! note
    Areal features (`land`, `ocean`, `lakes`) fill by default and are inserted
    **beneath** the field layers — `pcolormesh` rasterizes to a canvas that sits
    between the sphere layer and the overlay SVG, so a filled polygon added on
    top would hide the data.

## `.setExtent([lon0, lon1, lat0, lat1])`

Refits the projection to a bounding box and re-renders every layer, including
gridlines and overlays. Equivalent to cartopy's `ax.set_extent()`.

## Other methods

- `.marker(lat, lon, options?)` / `.clearMarker(id)` / `.clearMarkers()`
- `.title(text, options?)`
- `.onClick(fn)` — receives `{ lat, lon, value, x, y }`
- `.animate(frames, options?)` — returns a playback handle; pair it with `AnimationControls` (see the README)
- `.clear(typeOrId)` / `.clearAll()` / `.dispose()`
