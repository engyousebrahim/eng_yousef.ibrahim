export type MapCategory =
  | 'Cartographic Design'
  | 'Remote Sensing'
  | 'Environmental Mapping'
  | 'Terrain & Topographic Analysis'
  | 'Hydrology & Watershed Analysis'
  | 'Land Use / Land Cover'
  | 'Urban & Regional Planning'
  | 'Spatial Analysis'
  | 'Geospatial Modeling'
  | 'Other Specialized Projects';

export type PlateStyle =
  | 'contour'
  | 'spectral'
  | 'environmental'
  | 'relief'
  | 'watershed'
  | 'lulc'
  | 'urban'
  | 'spatial'
  | 'modeling'
  | 'specialized';

export interface MapProject {
  /** URL-safe unique identifier used for deep-linking (#/map/slug) */
  id: string;
  /** Sequential archive plate label (e.g. "01") */
  plateNumber: string;
  /** Display title — replace with the actual title from your uploaded map */
  title: string;
  /** Primary portfolio discipline category */
  category: MapCategory;
  /** Concise summary shown on cards and at the top of the project view */
  description: string;
  /** High-resolution original map image path (e.g. "/src/assets/maps/my-map.png") */
  image?: string;
  /** Optional smaller preview thumbnail path (falls back to `image`) */
  thumbnail?: string;
  /** Optional before image path for projects with verified temporal comparison */
  beforeImage?: string;
  /** Optional after image path for projects with verified temporal comparison */
  afterImage?: string;
  /** Labels for the comparison slider when before/after images are supplied */
  comparisonLabels?: {
    before: string;
    after: string;
  };
  /** Geographic extent or region (leave undefined when not supplied) */
  location?: string;
  /** Publication or completion year (leave undefined when not supplied) */
  year?: number;
  /** Verified source datasets (only include when provided) */
  dataSources?: string[];
  /** Software, libraries, or sensors used (only include when known) */
  software?: string[];
  /** Analytical workflow summary (only include when documented) */
  methodology?: string;
  /** Visual design notes covering typography, projection, palette, and legend */
  cartographicNotes?: string;
  /** Keywords used for search and filtering */
  tags: string[];
  /** Show inside the Featured Maps editorial showcase */
  featured?: boolean;
  /** Aspect ratio hint for clean framing without clipping legends */
  aspect?: 'landscape' | 'wide' | 'portrait' | 'square';
  /** Procedural archival plate art rendered when `image` has not been supplied yet */
  plateStyle: PlateStyle;
  /** Optional direct video URL (.mp4/.webm) or YouTube/Vimeo link for animated project showcase */
  videoUrl?: string;
  /** Original local filename used for automatic matching during bulk folder uploads */
  sourceFileName?: string;
  /** True only for template slots awaiting an uploaded map */
  isTemplateSlot?: boolean;
}

export interface ShowreelVideo {
  id: string;
  titleEn: string;
  titleAr: string;
  captionEn: string;
  captionAr: string;
  /** Direct .mp4/.webm URL, data URL, blob URL, or YouTube/Vimeo URL */
  url: string;
  /** Optional poster thumbnail image URL */
  poster?: string;
  kind: 'video' | 'embed';
}

export interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  summary: string;
}

export interface AchievementItem {
  year: string;
  title: string;
  context: string;
}

export interface SocialLink {
  id: 'whatsapp' | 'linkedin' | 'email' | 'facebook' | 'other';
  label: string;
  href: string;
  displayValue: string;
  external?: boolean;
}

export interface ProfileInfo {
  fullName: string;
  fullNameAr?: string;
  monogram: string;
  title: string;
  titleAr?: string;
  sloganEn?: string;
  sloganAr?: string;
  mottoEn?: string;
  mottoAr?: string;
  disciplines: string[];
  heroIntro: string;
  heroIntroAr?: string;
  manifesto: string;
  manifestoAr?: string;
  portraitImage?: string;
  /** Optional direct MP4/WebM URL or local blob URL played full-bleed behind the Hero */
  heroBgVideoUrl?: string;
  location?: string;
  biography: string[];
  biographyAr?: string[];
  experience: ExperienceItem[];
  expertise: string[];
  software: string[];
  achievements: AchievementItem[];
  email: string;
  whatsappUrl?: string;
  links: SocialLink[];
}
