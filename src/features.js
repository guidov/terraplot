// Named feature constants — mirrors cartopy.feature
export const Features = {
  COASTLINE:  'coastlines',
  COASTLINES: 'coastlines',
  BORDERS:    'borders',
  LAND:       'land',
  OCEAN:      'ocean',
  RIVERS:     'rivers',
  LAKES:      'lakes',
  STATES:     'states',
  CITIES:     'cities',
};

// Natural Earth CDN via jsdelivr (stable, versioned, fast CDN).
// 110m = coarse global overview; 50m = medium regional; 10m = detailed local.
// Use the _resolution option on addFeature() to pick a tier:
//   addFeature('coastlines', { resolution: '50m' })
const NE_BASE = 'https://cdn.jsdelivr.net/npm/world-atlas@2/';

// world-atlas@2 ships 110m and 50m as TopoJSON; we use the GeoJSON from
// naturalearth-land directly for simplicity at global scale.
// For web-first use the jsDelivr-hosted geojson from the ne_* packages.
const NE_GEOJSON = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson';

export const FEATURE_URLS = {
  coastlines: `${NE_GEOJSON}/ne_110m_coastline.geojson`,
  borders:    `${NE_GEOJSON}/ne_110m_admin_0_boundary_lines_land.geojson`,
  rivers:     `${NE_GEOJSON}/ne_110m_rivers_lake_centerlines.geojson`,
  lakes:      `${NE_GEOJSON}/ne_110m_lakes.geojson`,
  land:       `${NE_GEOJSON}/ne_110m_land.geojson`,
  ocean:      `${NE_GEOJSON}/ne_110m_ocean.geojson`,
  states:     `${NE_GEOJSON}/ne_110m_admin_1_states_provinces_lines.geojson`,
  cities:     'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_populated_places.geojson',
};

// Features that are areal (polygons) rather than line work — these default to
// a filled render, so a caller asking for LAND gets land, not land outlines.
export const AREAL_FEATURES = new Set(['land', 'ocean', 'lakes']);

// Default fill colours, roughly cartopy's cfeature palette.
export const FEATURE_FILLS = {
  land:  '#3b3b32',
  ocean: '#1a2a45',
  lakes: '#22406b',
};

// Higher-resolution alternatives — pass as url option to addFeature()
export const FEATURE_URLS_50M = {
  coastlines: `${NE_GEOJSON}/ne_50m_coastline.geojson`,
  borders:    `${NE_GEOJSON}/ne_50m_admin_0_boundary_lines_land.geojson`,
  rivers:     `${NE_GEOJSON}/ne_50m_rivers_lake_centerlines.geojson`,
  lakes:      `${NE_GEOJSON}/ne_50m_lakes.geojson`,
  land:       `${NE_GEOJSON}/ne_50m_land.geojson`,
  ocean:      `${NE_GEOJSON}/ne_50m_ocean.geojson`,
  states:     `${NE_GEOJSON}/ne_50m_admin_1_states_provinces_lines.geojson`,
  cities:     `${NE_GEOJSON}/ne_50m_populated_places.geojson`,
};

export const FEATURE_URLS_10M = {
  coastlines: `${NE_GEOJSON}/ne_10m_coastline.geojson`,
  borders:    `${NE_GEOJSON}/ne_10m_admin_0_boundary_lines_land.geojson`,
  rivers:     `${NE_GEOJSON}/ne_10m_rivers_lake_centerlines.geojson`,
  lakes:      `${NE_GEOJSON}/ne_10m_lakes.geojson`,
  land:       `${NE_GEOJSON}/ne_10m_land.geojson`,
  ocean:      `${NE_GEOJSON}/ne_10m_ocean.geojson`,
  states:     `${NE_GEOJSON}/ne_10m_admin_1_states_provinces_lines.geojson`,
  cities:     `${NE_GEOJSON}/ne_10m_populated_places.geojson`,
};

/**
 * URL for a named feature at a Natural Earth resolution tier.
 * @param {string} type  'coastlines' | 'borders' | 'land' | 'ocean' | …
 * @param {string} scale '110m' (default) | '50m' | '10m'
 */
export function featureUrl(type, scale = '110m') {
  const table = scale === '10m' ? FEATURE_URLS_10M
              : scale === '50m' ? FEATURE_URLS_50M
              : FEATURE_URLS;
  return table[type] ?? FEATURE_URLS[type] ?? null;
}
