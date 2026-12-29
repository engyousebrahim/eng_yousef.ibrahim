import type { MapCategory, MapProject, PlateStyle } from '../types/portfolio';

export interface ClassificationResult {
  category: MapCategory;
  plateStyle: PlateStyle;
  title: string;
  tags: string[];
  location?: string;
  year?: number;
  featured?: boolean;
}

export function normalizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const KNOWN_TITLES: Record<string, Partial<ClassificationResult>> = {
  'slope_eof the ras ghareb basin.jpg': {
    title: 'Slope of the Ras Ghareb Basin',
    category: 'Terrain & Topographic Analysis',
    plateStyle: 'relief',
    location: 'Ras Ghareb Basin',
    tags: ['Slope', 'DEM', 'Terrain', 'Ras Ghareb'],
    featured: true,
  },
  'tpi of the ras ghareb basin.jpg': {
    title: 'Topographic Position Index (TPI) — Ras Ghareb Basin',
    category: 'Terrain & Topographic Analysis',
    plateStyle: 'relief',
    location: 'Ras Ghareb Basin',
    tags: ['TPI', 'Geomorphology', 'Ras Ghareb'],
    featured: true,
  },
  'wetness of the ras ghareb basin.jpg': {
    title: 'Topographic Wetness Index — Ras Ghareb Basin',
    category: 'Hydrology & Watershed Analysis',
    plateStyle: 'watershed',
    location: 'Ras Ghareb Basin',
    tags: ['Wetness', 'TWI', 'Hydrology', 'Ras Ghareb'],
    featured: true,
  },
  'lst index for egypt in 2024..jpg': {
    title: 'LST Index for Egypt (2024)',
    category: 'Remote Sensing',
    plateStyle: 'spectral',
    location: 'Egypt',
    year: 2024,
    tags: ['LST', 'Thermal', 'Egypt', 'Remote Sensing'],
    featured: true,
  },
  'lst_landsat_.jpg': {
    title: 'Land Surface Temperature (Landsat)',
    category: 'Remote Sensing',
    plateStyle: 'spectral',
    tags: ['LST', 'Landsat', 'Thermal'],
  },
  'lst_prediction_.jpg': {
    title: 'Land Surface Temperature Prediction',
    category: 'Geospatial Modeling',
    plateStyle: 'modeling',
    tags: ['LST', 'Prediction', 'Modeling'],
  },
  'co_mean_2019_2024.jpg': {
    title: 'Carbon Monoxide (CO) Mean (2019–2024)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['CO', 'Air Quality', '2019–2024'],
  },
  'cd (mgl).jpg': {
    title: 'Cadmium (Cd) Concentration (mg/L)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Cadmium', 'Water Quality', 'Heavy Metals'],
  },
  'ni (mgl).jpg': {
    title: 'Nickel (Ni) Concentration (mg/L)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Nickel', 'Water Quality', 'Heavy Metals'],
  },
  'pb (mgl).jpg': {
    title: 'Lead (Pb) Concentration (mg/L)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Lead', 'Water Quality', 'Heavy Metals'],
  },
  'tds (mgl).jpg': {
    title: 'Total Dissolved Solids (TDS) (mg/L)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['TDS', 'Salinity', 'Water Quality'],
  },
  'rainfall in australia.jpg': {
    title: 'Rainfall Distribution in Australia',
    category: 'Environmental Mapping',
    plateStyle: 'watershed',
    location: 'Australia',
    tags: ['Rainfall', 'Precipitation', 'Australia'],
  },
  'temperatures in australia.jpg': {
    title: 'Temperature Distribution in Australia',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    location: 'Australia',
    tags: ['Temperature', 'Climate', 'Australia'],
  },
  'closest facility ..jpg': {
    title: 'Closest Facility Network Analysis',
    category: 'Spatial Analysis',
    plateStyle: 'spatial',
    tags: ['Network Analysis', 'Closest Facility', 'Routing'],
  },
  'location-allocation .jpg': {
    title: 'Location-Allocation Optimization',
    category: 'Spatial Analysis',
    plateStyle: 'spatial',
    tags: ['Network Analysis', 'Location-Allocation', 'Optimization'],
  },
  'service area .jpg': {
    title: 'Service Area Accessibility Analysis',
    category: 'Spatial Analysis',
    plateStyle: 'urban',
    tags: ['Service Area', 'Accessibility', 'Network'],
  },
  'latin america between kidnapping and assassination.jpg': {
    title: 'Latin America: Security Thematic Map',
    category: 'Cartographic Design',
    plateStyle: 'contour',
    location: 'Latin America',
    tags: ['Thematic', 'Cartography', 'Latin America'],
  },
  'prectotcorr_sum.png': {
    title: 'Cumulative Precipitation (PRECTOTCORR SUM)',
    category: 'Environmental Mapping',
    plateStyle: 'watershed',
    tags: ['Precipitation', 'Climate', 'NASA POWER'],
  },
  '1prectotcorr.png': {
    title: 'Corrected Precipitation (PRECTOTCORR)',
    category: 'Environmental Mapping',
    plateStyle: 'watershed',
    tags: ['Precipitation', 'Climate'],
  },
  't2m_max.png': {
    title: 'Maximum Air Temperature at 2m (T2M MAX)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Temperature', 'T2M', 'Climate'],
  },
  't2m_min.png': {
    title: 'Minimum Air Temperature at 2m (T2M MIN)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Temperature', 'T2M', 'Climate'],
  },
  't2m_range.png': {
    title: 'Air Temperature Range at 2m (T2M RANGE)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Temperature', 'T2M', 'Range'],
  },
  't2m 2.png': {
    title: 'Air Temperature at 2m (T2M)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Temperature', 'T2M'],
  },
  'ts.png': {
    title: 'Earth Skin Temperature (TS)',
    category: 'Remote Sensing',
    plateStyle: 'spectral',
    tags: ['Skin Temperature', 'Climate'],
  },
  'ws10m.png': {
    title: 'Wind Speed at 10m (WS10M)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Wind Speed', 'WS10M', 'Climate'],
  },
  'ws10m_max.png': {
    title: 'Maximum Wind Speed at 10m (WS10M MAX)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Wind Speed', 'WS10M'],
  },
  'ws10m_min.png': {
    title: 'Minimum Wind Speed at 10m (WS10M MIN)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Wind Speed', 'WS10M'],
  },
  'ws10m_range.png': {
    title: 'Wind Speed Range at 10m (WS10M RANGE)',
    category: 'Environmental Mapping',
    plateStyle: 'environmental',
    tags: ['Wind Speed', 'WS10M'],
  },
};

function humanizeBaseName(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, '');
  return withoutExt
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\.\.+$/, '')
    .trim();
}

export function classifyMapFile(fileName: string, relativePath = ''): ClassificationResult {
  const normalized = normalizeFileName(fileName);
  const known = KNOWN_TITLES[normalized];
  if (known) {
    return {
      title: known.title ?? humanizeBaseName(fileName),
      category: known.category ?? 'Other Specialized Projects',
      plateStyle: known.plateStyle ?? 'specialized',
      tags: known.tags ?? ['GIS'],
      location: known.location,
      year: known.year,
      featured: known.featured,
    };
  }

  const hay = `${fileName} ${relativePath}`.toLowerCase();

  if (hay.includes('layout') || hay.includes('layogfrut') || (hay.includes('lay') && hay.includes('ut'))) {
    return {
      title: humanizeBaseName(fileName),
      category: 'Cartographic Design',
      plateStyle: 'contour',
      tags: ['Layout', 'Cartography'],
    };
  }
  if (hay.includes('lst') || hay.includes('land surface temp') || hay.includes('temperature of egypt')) {
    return {
      title: humanizeBaseName(fileName),
      category: 'Remote Sensing',
      plateStyle: 'spectral',
      tags: ['LST', 'Thermal', 'Remote Sensing'],
    };
  }
  if (hay.includes('slope') || hay.includes('aspect') || hay.includes('contour') || hay.includes('dmem') || hay.includes('tpi')) {
    return {
      title: humanizeBaseName(fileName),
      category: 'Terrain & Topographic Analysis',
      plateStyle: 'relief',
      tags: ['Terrain', 'DEM', 'Topography'],
    };
  }
  if (hay.includes('wetness') || hay.includes('mndwi') || hay.includes('ndwi') || hay.includes('ndmi')) {
    return {
      title: humanizeBaseName(fileName),
      category: 'Hydrology & Watershed Analysis',
      plateStyle: 'watershed',
      tags: ['Hydrology', 'Water Index'],
    };
  }
  if (
    hay.includes('precip') ||
    hay.includes('prectotcorr') ||
    hay.includes('rainfall') ||
    hay.includes('rain') ||
    hay.includes('t2m') ||
    hay.includes('temperatures') ||
    hay.includes('ws10m') ||
    hay.includes('co_mean') ||
    hay.includes('mgl') ||
    hay.includes('tds')
  ) {
    return {
      title: humanizeBaseName(fileName),
      category: 'Environmental Mapping',
      plateStyle: 'environmental',
      tags: ['Climate', 'Environmental'],
    };
  }
  if (
    hay.includes('ndvi') ||
    hay.includes('nbr') ||
    hay.includes('arvi') ||
    hay.includes('gndvi') ||
    hay.includes('msavi') ||
    hay.includes('ndbai') ||
    hay.includes('ndbi') ||
    hay.includes('ndsi') ||
    hay.includes('savi') ||
    hay.includes('tndvi') ||
    hay.includes('trvddip') ||
    hay.includes('trvip') ||
    hay.includes('viaaap') ||
    hay.includes('viaaddap') ||
    hay.includes('vikkp') ||
    hay.includes('vilop') ||
    hay.includes('vip') ||
    hay.includes('mnvip')
  ) {
    return {
      title: humanizeBaseName(fileName),
      category: 'Remote Sensing',
      plateStyle: 'spectral',
      tags: ['Spectral Index', 'Remote Sensing'],
    };
  }
  if (hay.includes('closest facility') || hay.includes('location-allocation') || hay.includes('service area')) {
    return {
      title: humanizeBaseName(fileName),
      category: 'Spatial Analysis',
      plateStyle: 'spatial',
      tags: ['Network Analysis', 'Spatial'],
    };
  }
  if (hay.includes('hazard') || hay.includes('geomorpholog')) {
    return {
      title: 'Red Sea Geomorphological Hazards (Marsa Alam – Halayeb)',
      category: 'Geospatial Modeling',
      plateStyle: 'modeling',
      location: 'Red Sea, Egypt',
      tags: ['Hazards', 'Geomorphology', 'Red Sea'],
    };
  }

  return {
    title: humanizeBaseName(fileName),
    category: 'Other Specialized Projects',
    plateStyle: 'specialized',
    tags: ['GIS', 'Archive'],
  };
}

export function slugifyMapId(fileName: string, index: number): string {
  const clean = fileName
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `map-${clean || 'plate'}-${index}`;
}

export interface GitHubImportResult {
  projects: MapProject[];
  count: number;
}

/**
 * Loads all image files from a public GitHub repository via the GitHub Trees API
 * so the user's 155–500 maps stay permanently accessible on any device.
 */
export async function fetchMapsFromGitHub(
  repoInput: string,
  branch = 'main'
): Promise<GitHubImportResult> {
  const cleaned = repoInput
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '');
  const parts = cleaned.split('/');
  if (parts.length < 2) {
    throw new Error('Enter repo as username/repository or full GitHub URL.');
  }
  const [owner, repo] = parts;
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`;

  const res = await fetch(apiUrl);
  if (!res.ok) {
    throw new Error(
      `GitHub repository could not be read (${res.status}). Make sure it is public and branch "${branch}" exists.`
    );
  }
  const data = (await res.json()) as {
    tree?: Array<{ path: string; type: string }>;
  };

  const imageExts = /\.(jpe?g|png|webp|gif)$/i;
  const files = (data.tree ?? []).filter(
    (entry) => entry.type === 'blob' && imageExts.test(entry.path)
  );

  const projects: MapProject[] = files.map((entry, idx) => {
    const fileName = entry.path.split('/').pop() ?? entry.path;
    const info = classifyMapFile(fileName, entry.path);
    const encodedPath = entry.path
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');
    const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${encodedPath}`;
    return {
      id: slugifyMapId(entry.path, idx + 1),
      plateNumber: String(idx + 1).padStart(2, '0'),
      title: info.title,
      category: info.category,
      description: `${info.title} — imported from GitHub archive (${entry.path}).`,
      image: rawUrl,
      sourceFileName: fileName,
      location: info.location,
      year: info.year,
      tags: info.tags,
      featured: info.featured,
      aspect: 'landscape',
      plateStyle: info.plateStyle,
      isTemplateSlot: false,
    };
  });

  return { projects, count: projects.length };
}
