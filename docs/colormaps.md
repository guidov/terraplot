# Colormaps

```javascript
import { Colormaps, ColormapGroups, resolveColormap } from 'terraplot';

Colormaps.viridis       // perceptually uniform
Colormaps.plasma
Colormaps.RdYlBu_r      // warm = red, cold = blue — standard temperature anomaly
Colormaps.RdBu_r
Colormaps.YlGnBu        // precipitation
Colormaps.BuPu
Colormaps.OrRd
Colormaps.Blues
```

Every colormap is a plain function `(t: 0–1) => [r, g, b]`, so a custom one is
just a function:

```javascript
const grayscale = t => [t * 255, t * 255, t * 255];
map.pcolormesh(lons, lats, field, { cmap: grayscale });
```

Field methods accept either a name or a function; `resolveColormap(nameOrFn)`
performs that lookup directly. `ColormapGroups` lists them by family, including
the [cmocean](https://matplotlib.org/cmocean/) oceanographic set.

## Colorbar

```javascript
import { Colorbar } from 'terraplot';

new Colorbar('#cbar', {
  cmap: 'RdBu_r', vmin: -30, vmax: 30,
  label: '2 m temperature [°C]',
  orientation: 'horizontal',   // or 'vertical'
  position: 'bottom',          // 'top' | 'left' | 'right'
  scale: 'linear',             // 'log' | 'symlog' | 'power' | 'sqrt'
  ticks: 5,                    // a count, or an explicit array of values
});
```

The first argument takes a CSS selector or a DOM element.
