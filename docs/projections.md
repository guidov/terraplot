# Projections

52 projections, resolved by name — case- and separator-insensitive, so
`naturalEarth`, `natural_earth` and `naturalearth` are the same. Import
`PROJECTION_NAMES` for the full list.

```javascript
import { GeoMap, PROJECTION_NAMES } from 'terraplot';
console.log(PROJECTION_NAMES.length);   // 52
```

| Family | Names |
|--------|-------|
| Cylindrical | `equirectangular` / `platecarree`, `mercator`, `transverseMercator`, `miller`, `cylindricalEqualArea` |
| Pseudocylindrical | `robinson`, `mollweide`, `sinusoidal`, `equalEarth`, `naturalEarth1`, `naturalEarth2`, `eckert1`–`eckert6` |
| Azimuthal | `orthographic`, `stereographic`, `azimuthalEqualArea`, `azimuthalEquidistant`, `gnomonic`, `nearsidePerspective` |
| Conic | `conicEqualArea` / `albers`, `conicConformal` / `lambertConformal`, `conicEquidistant` |
| Other | `aitoff`, `hammer`, `winkelTripel`, `bonne`, `polyconic`, `lagrange`, `vanDerGrinten`, `times` |
| Interrupted | `interruptedGoodeHomolosine`, `interruptedMollweide`, `interruptedSinusoidal`, `interruptedBoggs` |

!!! tip
    An unknown name logs a console warning and falls back to
    `equirectangular` rather than throwing — a wrong-but-plausible map is the
    worst silent failure, so check the console if a projection looks off.

## Projection parameters

```javascript
// Conic projections take two standard parallels
new GeoMap('#map', { projection: 'lambertConformal', parallels: [33, 45] });

// Satellite view from a finite height, in multiples of Earth radius
new GeoMap('#map', { projection: 'nearsidePerspective', distance: 6.6, tilt: 25 });

// Rotated pole — the native grid of many regional climate models
new GeoMap('#map', { projection: 'equirectangular', rotate: [162, 50.75, 0] });
```

`rotate` takes d3's `[λ, φ, γ]` triple and overrides `center`. To put the
rotated system's north pole at geographic `(poleLon, poleLat)`, use
`[-poleLon, 90 - poleLat, 0]`.

## Powered by

Projections come from [d3-geo](https://github.com/d3/d3-geo) and
[d3-geo-projection](https://github.com/d3/d3-geo-projection), both ISC licensed.
