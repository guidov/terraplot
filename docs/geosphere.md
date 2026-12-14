# GeoSphere — the 3D globe

```javascript
import { GeoSphere, Features } from 'terraplot';

const globe = new GeoSphere('#globe', {
  earthSurface: 'satellite',   // 'shaded_relief' | 'none' | an image URL
  autoRotate: true,
});
globe.pcolormesh(lons, lats, field, { cmap: 'RdYlBu_r', alpha: 0.65 });
globe.addFeature(Features.COASTLINES, { color: '#39FF14', linewidth: 2 });
globe.setPointOfView({ lat: 60, lng: -95, altitude: 2.5 });
```

## `new GeoSphere(container, options?)`

| Option | Default | Meaning |
|---|---|---|
| `earthSurface` | `'satellite'` | night lights, blue marble, plain sphere, or an image URL |
| `autoRotate` | `true` | spin the globe; drag and zoom still work either way |

## Field methods

### `.pcolormesh(lons, lats, field, options?)`

Smooth colour fill. Options: `cmap`, `alpha`, `vmin`, `vmax`, `name`, `units`.

### `.contourf(lons, lats, field, options?)`

As `pcolormesh`, quantized into bands. Adds `levels` (default 12).

### `.contour(lons, lats, field, options?)`

Unfilled isolines. Options: `levels`, `color` or `cmap`, `linewidth`, `alpha`.

`contourf` and `contour` at the same `levels` align exactly — both come from one
contour generator at the same band-edge thresholds, so isolines land on the fill
boundaries by construction.

## Other methods

- `.addFeature(type, options?)` — `coastlines`, `borders`, `cities`
- `.clear(typeOrId)` / `.clearAll()`
- `.setAutoRotate(bool)`
- `.setPointOfView({ lat, lng, altitude })`
- `.animate(frames, options?)` — returns a playback handle; pair it with `AnimationControls` (see the README)
- `.dispose()`
