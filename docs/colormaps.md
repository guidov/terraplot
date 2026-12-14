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
  position: 'bottom',          // 'top' | 'left' | 'right', or null to stay in flow
  scale: 'linear',             // 'log' | 'symlog' | 'power' | 'sqrt'
  levels: null,                // a band count or edges: a banded contourf bar
  spacing: 'uniform',          // banded bars: equal room per band, or 'proportional'
  ticks: 5,                    // a count (round values), or explicit values
  format: '.0f',               // '.Nf' | '.Ng' | 'd' | '.N%' | a function
});
```

The first argument takes a CSS selector or a DOM element. Each tick sits at its
value's position on the scale, so a log bar spaces decades evenly. A banded bar
labels its band edges — as many as fit — and by default gives every band the
same room, so uneven edges like `[0, 1, 2, 5, 10, 20]` stay legible. A bar given
the same `cmap`, `vmin`, `vmax`, `scale` and `levels` as a field layer shows
exactly the colours the map uses. Without `format`, labels carry just enough
decimals to tell the ticks apart.
