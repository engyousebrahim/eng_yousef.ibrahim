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

export function DisciplineMarquee() {
  const { lang } = useStudio();
  const items = lang === 'ar' ? ITEMS_AR : ITEMS_EN;
  const track = [...items, ...items];

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="group relative overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--bg-alt)] py-4 select-none"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[var(--bg-alt)] to-transparent sm:w-28" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[var(--bg-alt)] to-transparent sm:w-28" />

      <motion.div
        className="flex w-max items-center gap-10 whitespace-nowrap"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ repeat: Infinity, ease: 'linear', duration: 36 }}
        style={{ willChange: 'transform' }}
      >
        {track.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-10 text-xs font-medium tracking-[0.04em] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink-secondary)]"
          >
            <span>{item}</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[var(--accent-secondary)] opacity-75" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
