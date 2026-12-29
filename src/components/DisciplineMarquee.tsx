import { motion } from 'framer-motion';
import { useStudio } from '../context/StudioContext';

const ITEMS_EN = [
  'GIS & Digital Mapping',
  'Remote Sensing',
  'GeoAI & Deep Learning',
  'Spatial Analysis',
  'Satellite Image Processing',
  'Surveying Engineering',
  'Technical Office',
  'Cartographic Design',
];

const ITEMS_AR = [
  'نظم المعلومات الجغرافية',
  'الاستشعار عن بُعد',
  'GeoAI والتعلم العميق',
  'التحليل المكاني',
  'معالجة صور الأقمار الصناعية',
  'هندسة المساحة',
  'المكتب الفني',
  'التصميم الكارتوجرافي',
];

const ROW2_EN = [
  'ArcGIS Pro',
  'QGIS',
  'Python GeoPandas',
  'Google Earth Engine',
  'DEM & Watershed',
  'Thermal LST',
  'AutoCAD Civil',
  'ENVI & ERDAS',
];

const ROW2_AR = [
  'ArcGIS Pro',
  'QGIS',
  'Python GeoPandas',
  'Google Earth Engine',
  'الارتفاعات والأحواض المائية',
  'الحرارة السطحية LST',
  'AutoCAD Civil',
  'ENVI & ERDAS',
];

export function DisciplineMarquee() {
  const { lang } = useStudio();
  const row1 = lang === 'ar' ? ITEMS_AR : ITEMS_EN;
  const row2 = lang === 'ar' ? ROW2_AR : ROW2_EN;
  const track1 = [...row1, ...row1];
  const track2 = [...row2, ...row2];

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="group relative overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--bg-alt)] py-4 select-none"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[var(--bg-alt)] to-transparent sm:w-28" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[var(--bg-alt)] to-transparent sm:w-28" />

      <div className="space-y-2.5">
        <motion.div
          className="flex w-max items-center gap-10 whitespace-nowrap"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ repeat: Infinity, ease: 'linear', duration: 34 }}
          style={{ willChange: 'transform' }}
        >
          {track1.map((item, idx) => (
            <span
              key={`r1-${item}-${idx}`}
              className="inline-flex items-center gap-10 text-xs font-semibold tracking-[0.04em] text-[var(--ink-secondary)] transition-colors group-hover:text-[var(--ink-primary)]"
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-[var(--accent-secondary)] opacity-85" />
            </span>
          ))}
        </motion.div>

        <motion.div
          className="flex w-max items-center gap-10 whitespace-nowrap"
          animate={{ x: ['-50%', '0%'] }}
          transition={{ repeat: Infinity, ease: 'linear', duration: 40 }}
          style={{ willChange: 'transform' }}
        >
          {track2.map((item, idx) => (
            <span
              key={`r2-${item}-${idx}`}
              className="inline-flex items-center gap-10 font-mono text-[11px] font-medium tracking-[0.04em] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent-secondary)]"
            >
              <span>{item}</span>
              <span className="h-1 w-1 rounded-full bg-[var(--accent-primary)] opacity-70" />
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
