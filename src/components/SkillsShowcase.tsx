import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Cpu,
  Database,
  Globe,
  Layers,
  Map,
  Satellite,
  Sparkles,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { SpotlightCard } from './SpotlightCard';

type SkillGroup = 'All' | 'GIS & Mapping' | 'Remote Sensing' | 'GeoAI & Code' | 'Surveying';

interface ToolItem {
  name: string;
  roleEn: string;
  roleAr: string;
  group: Exclude<SkillGroup, 'All'>;
  groupAr: string;
  icon: typeof Map;
}

const TOOLKIT: ToolItem[] = [
  { name: 'ArcGIS Pro', roleEn: 'Thematic cartography, spatial analyst & layouts', roleAr: 'خرائط موضوعية وتحليل مكاني وإخراج طباعي', group: 'GIS & Mapping', groupAr: 'GIS وخرائط', icon: Map },
  { name: 'QGIS', roleEn: 'Open-source GIS mapping, vector editing & plugins', roleAr: 'خرائط مفتوحة المصدر وتحرير بيانات متجهة', group: 'GIS & Mapping', groupAr: 'GIS وخرائط', icon: Layers },
  { name: 'Adobe Illustrator', roleEn: 'Cartographic finishing, typography & atlas design', roleAr: 'إخراج كارتوجرافي وتنسيق خطوط الأطالس', group: 'GIS & Mapping', groupAr: 'GIS وخرائط', icon: Sparkles },
  { name: 'Google Earth Engine', roleEn: 'Cloud-scale satellite processing & time series', roleAr: 'معالجة سحابية لصور الأقمار والسلاسل الزمنية', group: 'Remote Sensing', groupAr: 'استشعار عن بُعد', icon: Globe },
  { name: 'Satellite Image Processing', roleEn: 'Spectral bands, indices & change detection', roleAr: 'نطاقات طيفية ومؤشرات ورصد التغيرات', group: 'Remote Sensing', groupAr: 'استشعار عن بُعد', icon: Satellite },
  { name: 'Python (GeoPandas · Rasterio)', roleEn: 'Automated spatial pipelines & batch rasters', roleAr: 'أتمتة المعالجة المكانية وتحليل الراستر المجمّع', group: 'GeoAI & Code', groupAr: 'GeoAI وبرمجة', icon: Cpu },
  { name: 'GeoAI & Deep Learning', roleEn: 'Feature extraction & spatial classification workflows', roleAr: 'استخلاص المعالم والتصنيف المكاني بالذكاء الاصطناعي', group: 'GeoAI & Code', groupAr: 'GeoAI وبرمجة', icon: Sparkles },
  { name: 'PostGIS', roleEn: 'Spatial SQL databases, indexing & geometry queries', roleAr: 'قواعد بيانات مكانية وفهرسة واستعلامات جغرافية', group: 'GeoAI & Code', groupAr: 'GeoAI وبرمجة', icon: Database },
  { name: 'Surveying & Technical Office', roleEn: 'Coordinate precision, DEMs & topographic analysis', roleAr: 'دقة الإحداثيات ونماذج الارتفاع والتحليل الطبوغرافي', group: 'Surveying', groupAr: 'مساحة ومكتب فني', icon: Compass },
];

const GROUPS: Array<{ id: SkillGroup; en: string; ar: string }> = [
  { id: 'All', en: 'All', ar: 'الكل' },
  { id: 'GIS & Mapping', en: 'GIS & Mapping', ar: 'GIS وخرائط' },
  { id: 'Remote Sensing', en: 'Remote Sensing', ar: 'استشعار عن بُعد' },
  { id: 'GeoAI & Code', en: 'GeoAI & Code', ar: 'GeoAI وبرمجة' },
  { id: 'Surveying', en: 'Surveying', ar: 'مساحة' },
];

export function SkillsShowcase() {
  const { lang, t } = useStudio();
  const [group, setGroup] = useState<SkillGroup>('All');

  const visible = group === 'All' ? TOOLKIT : TOOLKIT.filter((tool) => tool.group === group);

  return (
    <div className="mt-20 border-t border-[var(--border-subtle)] pt-14">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs text-[var(--accent-secondary)]">
            {t.about.toolsKicker}
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
            {t.about.toolsTitle}
          </h3>
        </div>

        <div role="tablist" className="flex flex-wrap items-center gap-1.5">
          {GROUPS.map((g) => {
            const active = group === g.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGroup(g.id)}
                className={`relative min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'text-[var(--bg-canvas)]'
                    : 'bg-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skills-group-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-[var(--ink-primary)]"
                  />
                )}
                <span className="relative z-10">{lang === 'ar' ? g.ar : g.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      <motion.div layout className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <motion.div
                key={tool.name}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.36,
                  delay: Math.min(idx * 0.04, 0.28),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group"
              >
                <SpotlightCard className="h-full rounded-xl">
                  <div className="flex h-full items-start gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors duration-300 group-hover:border-[var(--accent-secondary)]/60">
                    <motion.div
                      whileHover={{ rotate: -6, scale: 1.08 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--accent-secondary)] transition-colors group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--accent-contrast)]"
                    >
                      <Icon className="h-4 w-4" />
                    </motion.div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {tool.name}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                        {lang === 'ar' ? tool.roleAr : tool.roleEn}
                      </p>
                      <p className="mt-2 font-mono text-[11px] text-[var(--accent-secondary)]">
                        {lang === 'ar' ? tool.groupAr : tool.group}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
