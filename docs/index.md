# terraplot

**Cartopy-inspired scientific field visualization for the browser** — 2D map
projections and an interactive 3D globe, driven by three.js and d3-geo.

```javascript
import { GeoMap, Colormaps } from 'terraplot';

const map = new GeoMap('#map', { projection: 'robinson', center: [-100, 0] });
map.contourf(lons, lats, field, { levels: 16, cmap: 'RdBu_r' });
map.addFeature('land', { scale: '50m' });
map.gridlines({ xstep: 30, ystep: 30, drawLabels: true });
```

## Installation

```bash
npm install terraplot three
```

`three` is a peer dependency, needed only for the 3D `GeoSphere`. `geotiff` is
an optional peer dependency for `unpackGeoTiff`.

## Two renderers, one field API

| | `GeoSphere` | `GeoMap` |
|---|---|---|
| Surface | interactive 3D globe (three.js) | flat projection (d3-geo) |
| Fields | `pcolormesh`, `contourf`, `contour` | same, plus `quiver` and `barbs` |
| Features | coastlines, borders, cities | all of those, at three Natural Earth resolutions |
| Extras | auto-rotate, point of view | gridlines, plot/scatter/text, tooltips, extents |

Both take the same `(lons, lats, field)` arguments, so a field can move between
them unchanged.

## Input format

`lons` and `lats` are 1D arrays; `field` is either a 2D array indexed
`field[j][i]` (j = lat, i = lon) or a flat row-major `TypedArray`. `null` and
`NaN` cells render transparent.

## Python

[pyterraplot](https://pyterraplot.readthedocs.io) drives all of this from
xarray, with a matplotlib/cartopy API, and writes self-contained HTML files
with the bundle inlined.

## License

MIT. The distributed bundle includes d3-geo, d3-geo-projection, d3-contour and
d3-scale-chromatic, all ISC. Both licences are permissive — the bundle may be
redistributed inside a closed-source product — provided the copyright notices
travel with it.
