import type { MapCategory, MapProject } from '../types/portfolio';

/**
 * Canonical list of portfolio categories.
 * The Map Collection toolbar automatically hides empty categories once
 * you populate this file with your uploaded maps.
 */
export const MAP_CATEGORIES: MapCategory[] = [
  'Cartographic Design',
  'Remote Sensing',
  'Environmental Mapping',
  'Terrain & Topographic Analysis',
  'Hydrology & Watershed Analysis',
  'Land Use / Land Cover',
  'Urban & Regional Planning',
  'Spatial Analysis',
  'Geospatial Modeling',
  'Other Specialized Projects',
];

/**
 * Portfolio Project Catalog
 * ---------------------------------------------------------------------------
 * No map files were attached yet, so these archival plates serve as clean,
 * honest template entries without invented locations, statistics, or claims.
 *
 * To add your actual map:
 * 1. Save your high-resolution map export into `/src/assets/maps/`.
 * 2. Update or append an object below with `image: '/src/assets/maps/...'`,
 *    its real `title`, `category`, `description`, `location`, `year`, and any
 *    verified `dataSources`, `software`, `methodology`, and `cartographicNotes`.
 * 3. Set `isTemplateSlot: false`.
 * 4. For before-and-after change detection maps, provide both `beforeImage`
 *    and `afterImage` to enable the interactive comparison slider automatically.
 */
export const MAP_PROJECTS: MapProject[] = [
  {
    id: 'plate-01-cartographic-design',
    plateNumber: '01',
    title: 'Cartographic Design Plate',
    category: 'Cartographic Design',
    description:
      'Reserved archival slot for a flagship thematic or reference map export. Original composition, hierarchy, and legend will be preserved at full resolution.',
    cartographicNotes:
      'Template framing preserves full-bleed aspect ratio and legend margins inside both gallery cards and the full-screen inspection viewer.',
    tags: ['Thematic', 'Reference', 'Print Layout'],
    featured: true,
    aspect: 'wide',
    plateStyle: 'contour',
    isTemplateSlot: true,
  },
  {
    id: 'plate-02-remote-sensing',
    plateNumber: '02',
    title: 'Remote Sensing Analysis Plate',
    category: 'Remote Sensing',
    description:
      'Prepared for multispectral imagery, vegetation indices, or temporal change-detection outputs. Supports an interactive before-and-after slider once paired images are provided.',
    cartographicNotes:
      'When both baseline and follow-up rasters are attached via `beforeImage` and `afterImage`, visitors can compare states directly inside the viewer.',
    tags: ['Satellite', 'Spectral', 'Change Detection'],
    featured: true,
    aspect: 'landscape',
    plateStyle: 'spectral',
    isTemplateSlot: true,
  },
  {
    id: 'plate-03-terrain-topography',
    plateNumber: '03',
    title: 'Terrain & Topographic Plate',
    category: 'Terrain & Topographic Analysis',
    description:
      'Structured slot for elevation contours, shaded relief compositions, slope-aspect studies, or ridge-and-valley profiles.',
    cartographicNotes:
      'Supports zoom-and-pan inspection so dense contour labels, spot heights, and cross-section annotations remain legible.',
    tags: ['DEM', 'Relief', 'Contours'],
    featured: true,
    aspect: 'portrait',
    plateStyle: 'relief',
    isTemplateSlot: true,
  },
  {
    id: 'plate-04-hydrology-watershed',
    plateNumber: '04',
    title: 'Hydrology & Watershed Plate',
    category: 'Hydrology & Watershed Analysis',
    description:
      'Reserved plate for drainage networks, basin delineation, flood-extent studies, or flow-accumulation visualizations.',
    tags: ['Watershed', 'Drainage', 'Basin'],
    featured: true,
    aspect: 'landscape',
    plateStyle: 'watershed',
    isTemplateSlot: true,
  },
  {
    id: 'plate-05-environmental-mapping',
    plateNumber: '05',
    title: 'Environmental Mapping Plate',
    category: 'Environmental Mapping',
    description:
      'Archive frame for climate anomalies, habitat distribution, coastal monitoring, or ecological sensitivity studies.',
    tags: ['Ecology', 'Climate', 'Conservation'],
    aspect: 'landscape',
    plateStyle: 'environmental',
    isTemplateSlot: true,
  },
  {
    id: 'plate-06-land-use-land-cover',
    plateNumber: '06',
    title: 'Land Use & Land Cover Plate',
    category: 'Land Use / Land Cover',
    description:
      'Dedicated frame for classified land-cover maps, transition matrices, or agricultural and forestry mapping.',
    tags: ['LULC', 'Classification', 'Raster'],
    aspect: 'square',
    plateStyle: 'lulc',
    isTemplateSlot: true,
  },
  {
    id: 'plate-07-urban-regional-planning',
    plateNumber: '07',
    title: 'Urban & Regional Planning Plate',
    category: 'Urban & Regional Planning',
    description:
      'Template slot for zoning layouts, transit accessibility maps, morphological studies, or infrastructure networks.',
    tags: ['Urban Form', 'Transit', 'Planning'],
    aspect: 'landscape',
    plateStyle: 'urban',
    isTemplateSlot: true,
  },
  {
    id: 'plate-08-spatial-analysis',
    plateNumber: '08',
    title: 'Spatial Analysis Plate',
    category: 'Spatial Analysis',
    description:
      'Prepared for proximity analysis, clustering outputs, network service areas, or multi-criteria overlay studies.',
    tags: ['Overlay', 'Network', 'Clustering'],
    aspect: 'landscape',
    plateStyle: 'spatial',
    isTemplateSlot: true,
  },
  {
    id: 'plate-09-geospatial-modeling',
    plateNumber: '09',
    title: 'Geospatial Modeling Plate',
    category: 'Geospatial Modeling',
    description:
      'Reserved plate for suitability modeling, surface interpolation, risk simulations, or predictive spatial workflows.',
    tags: ['Interpolation', 'Suitability', 'GeoAI'],
    aspect: 'landscape',
    plateStyle: 'modeling',
    isTemplateSlot: true,
  },
  {
    id: 'plate-10-specialized-project',
    plateNumber: '10',
    title: 'Specialized Cartography Plate',
    category: 'Other Specialized Projects',
    description:
      'Flexible archival plate for bespoke atlas spreads, bivariate themes, historical reconstructions, or custom visual experiments.',
    tags: ['Atlas', 'Experimental', 'Custom'],
    aspect: 'landscape',
    plateStyle: 'specialized',
    isTemplateSlot: true,
  },
];
