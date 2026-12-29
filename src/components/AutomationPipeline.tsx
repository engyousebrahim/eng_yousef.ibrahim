import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Cpu,
  Layers,
  Map as MapIcon,
  Pause,
  Play,
  Satellite,
  Workflow,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';

const PIPELINE_STAGES = [
  {
    id: 'ingest',
    step: '01',
    icon: Satellite,
    titleEn: 'Data Ingestion',
    titleAr: 'استقبال البيانات',
    shortEn: 'Satellite · DEM · Survey',
    shortAr: 'أقمار صناعية · DEM · رفع مساحي',
    detailEn:
      'Automated collection and projection alignment for multispectral rasters, elevation models, and field surveying coordinates.',
    detailAr:
      'تجميع آلي ومواءمة أنظمة الإحداثيات لصور الأقمار الصناعية ونماذج الارتفاعات الرقمية والبيانات المساحية الميدانية.',
    tools: ['Sentinel-2', 'Landsat', 'SRTM / DEM', 'Survey CSV'],
  },
  {
    id: 'engine',
    step: '02',
    icon: Workflow,
    titleEn: 'Automation Engine',
    titleAr: 'محرك الأتمتة',
    shortEn: 'Python · ModelBuilder · GEE',
    shortAr: 'بايثون · ModelBuilder · GEE',
    detailEn:
      'Repeatable scripting pipelines handling atmospheric preprocessing, batch clipping, raster algebra, and quality validation.',
    detailAr:
      'مسارات برمجية متكررة لمعالجة الصور وقصّ الطبقات بشكل مجمّع وإجراء العمليات الحسابية على الراستر وفحص الجودة.',
    tools: ['GeoPandas', 'Rasterio', 'ArcPy', 'Earth Engine'],
  },
  {
    id: 'geoai',
    step: '03',
    icon: Cpu,
    titleEn: 'GeoAI & Analysis',
    titleAr: 'التحليل و GeoAI',
    shortEn: 'Classification · Modeling',
    shortAr: 'تصنيف آلي · نمذجة مكانية',
    detailEn:
      'Spectral index calculation, land-cover classification, hydrological delineation, and spatial suitability modeling.',
    detailAr:
      'حساب المؤشرات الطيفية، تصنيف الغطاء الأرضي، استخلاص الأحواض المائية، وبناء نماذج الملاءمة المكانية.',
    tools: ['NDVI / NDWI', 'LULC', 'Hydrology', 'Spatial Stats'],
  },
  {
    id: 'cartography',
    step: '04',
    icon: MapIcon,
    titleEn: 'Final Cartography',
    titleAr: 'الإخراج الكارتوجرافي',
    shortEn: 'Print · Web · High-Res',
    shortAr: 'طباعة · ويب · دقة عالية',
    detailEn:
      'Clean visual hierarchy, balanced legends, neatlines, north arrows, and print-ready exports built for decision-makers.',
    detailAr:
      'تسلسل بصري واضح، مفاتيح خرائط متزنة، إطارات متقنة وتصدير عالي الدقة جاهز للطباعة والعرض التفاعلي.',
    tools: ['ArcGIS Pro', 'QGIS Layout', 'Illustrator', 'SVG / PNG'],
  },
];

export function AutomationPipeline() {
  const { lang } = useStudio();
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);

  useEffect(() => {
    if (!autoCycle) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [autoCycle]);

  const active = PIPELINE_STAGES[activeIdx];

  return (
    <div className="mt-16 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-xl sm:p-8 lg:p-10">
      <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent-secondary)]">
            <Layers className="h-3.5 w-3.5" />
            <span>
              {lang === 'ar' ? 'خط الأتمتة الجيومكانية' : 'Automated Geospatial Pipeline'}
            </span>
          </p>
          <h3 className="mt-2.5 text-xl font-semibold tracking-[-0.015em] text-[var(--ink-primary)] sm:text-2xl">
            {lang === 'ar'
              ? 'مسار عمل تفاعلي من القمر الصناعي إلى الخريطة'
              : 'Interactive Flow: From Satellite to Final Map'}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setAutoCycle((v) => !v)}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-md border border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-secondary)] sm:self-end"
        >
          {autoCycle ? <Pause className="h-3.5 w-3.5 text-[var(--accent-secondary)]" /> : <Play className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />}
          <span>
            {autoCycle
              ? lang === 'ar'
                ? 'تشغيل تلقائي'
                : 'Auto-Cycling'
              : lang === 'ar'
                ? 'يدوي'
                : 'Paused'}
          </span>
        </button>
      </div>

      {/* Animated stage nodes + flowing signal connector */}
      <div className="relative mt-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-9 hidden h-px bg-[var(--border-strong)] lg:block"
        >
          <motion.div
            animate={{
              x: lang === 'ar' ? ['100%', '-100%'] : ['-100%', '100%'],
            }}
            transition={{ repeat: Infinity, duration: 3.2, ease: 'linear' }}
            className="h-full w-1/3 bg-gradient-to-r from-transparent via-[var(--accent-secondary)] to-transparent"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isActive = idx === activeIdx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setAutoCycle(false);
                }}
                className={`group relative flex flex-col items-start rounded-xl border p-5 text-start transition-all duration-300 ${
                  isActive
                    ? 'border-[var(--accent-secondary)] bg-[var(--bg-alt)] shadow-lg'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                      isActive
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent-secondary)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                    {stage.step}
                  </span>
                </div>

                <h4 className="mt-4 text-sm font-semibold text-[var(--ink-primary)] sm:text-base">
                  {lang === 'ar' ? stage.titleAr : stage.titleEn}
                </h4>
                <p className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
                  {lang === 'ar' ? stage.shortAr : stage.shortEn}
                </p>

                {isActive && (
                  <motion.span
                    layoutId="pipeline-active-bar"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] rounded-b-xl bg-[var(--accent-secondary)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live stage detail panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 flex flex-col gap-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
            {lang === 'ar' ? active.detailAr : active.detailEn}
          </p>
          <div className="flex flex-wrap gap-2">
            {active.tools.map((tool) => (
              <span
                key={tool}
                className="font-mono text-[11px] text-[var(--accent-secondary)]"
              >
                {tool}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
