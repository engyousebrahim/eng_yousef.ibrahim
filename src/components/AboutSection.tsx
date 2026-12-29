import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Compass, Cpu, Expand, Layers, Satellite, X } from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { useStudio } from '../context/StudioContext';
import { GeoLogo } from './GeoLogo';
import { SpotlightCard } from './SpotlightCard';
import { AutomationPipeline } from './AutomationPipeline';
import { SkillsShowcase } from './SkillsShowcase';
import { SectionAmbientCanvas } from './SectionAmbientCanvas';

const PILLARS = [
  {
    icon: Layers,
    titleEn: 'GIS & Digital Mapping',
    titleAr: 'نظم المعلومات الجغرافية',
    descEn: 'Structured geodatabases, clean cartographic hierarchy, print-ready thematic spreads, and accurate spatial symbology.',
    descAr: 'قواعد بيانات جغرافية منظمة، تدرج بصري واضح، وخرائط موضوعية عالية الدقة جاهزة للطباعة والنشر.',
  },
  {
    icon: Satellite,
    titleEn: 'Remote Sensing',
    titleAr: 'الاستشعار عن بُعد',
    descEn: 'Satellite image processing, multispectral band indices, land-cover classification, and multi-temporal change detection.',
    descAr: 'معالجة صور الأقمار الصناعية، المؤشرات الطيفية، تصنيف الغطاء الأرضي، ورصد التغيرات عبر الزمن.',
  },
  {
    icon: Cpu,
    titleEn: 'GeoAI & Automation',
    titleAr: 'GeoAI والأتمتة المكانية',
    descEn: 'Python-driven spatial pipelines, batch raster workflows, automated quality checks, and deep-learning geospatial experiments.',
    descAr: 'مسارات معالجة مكانية مؤتمتة بـ Python، تحليل راستر مجمّع، وتطبيقات ذكاء اصطناعي جغرافي.',
  },
  {
    icon: Compass,
    titleEn: 'Surveying & Technical Office',
    titleAr: 'المساحة والمكتب الفني',
    descEn: 'Coordinate-system precision, elevation modeling, topographic analysis, and engineering-ready deliverables.',
    descAr: 'دقة نظم الإحداثيات، نماذج الارتفاعات الرقمية، التحليل الطبوغرافي، ومخرجات هندسية جاهزة.',
  },
];

const WORKFLOW = [
  {
    step: '01',
    titleEn: 'Acquisition & Preprocessing',
    titleAr: 'جمع وتجهيز البيانات',
    detailEn: 'Satellite scenes, DEMs, vector layers, and coordinate projection alignment.',
    detailAr: 'صور فضائية ونماذج ارتفاع وطبقات متجهة مع ضبط أنظمة الإحداثيات.',
  },
  {
    step: '02',
    titleEn: 'Spatial & Spectral Analysis',
    titleAr: 'التحليل المكاني والطيفي',
    detailEn: 'Automated geoprocessing scripts, terrain derivatives, indices, and overlay modeling.',
    detailAr: 'أتمتة المعالجة الجغرافية، اشتقاق التضاريس، المؤشرات والنمذجة المكانية.',
  },
  {
    step: '03',
    titleEn: 'Cartographic Design',
    titleAr: 'الإخراج الكارتوجرافي',
    detailEn: 'Balanced visual hierarchy, legible typography, clean neatlines, and intact legends.',
    detailAr: 'توازن بصري احترافي، خطوط واضحة، إطارات متقنة ومفاتيح خرائط كاملة.',
  },
  {
    step: '04',
    titleEn: 'Quality Review & Delivery',
    titleAr: 'المراجعة والتسليم',
    detailEn: 'Scale checks, metadata documentation, and high-resolution multi-format map export.',
    detailAr: 'مراجعة المقاييس وتوثيق البيانات وتصدير الخرائط بأعلى جودة ممكنة.',
  },
];

export function AboutSection() {
  const { lang, t } = useStudio();
  const { profile } = usePortfolioData();
  const [lightboxMedia, setLightboxMedia] = useState<{ src: string; alt: string } | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress: portraitScroll } = useScroll({
    target: portraitWrapRef,
    offset: ['start end', 'end start'],
  });
  const portraitImgScale = useTransform(portraitScroll, [0, 0.5, 1], [1.08, 1.01, 1.05]);
  const portraitImgY = useTransform(portraitScroll, [0, 1], ['-3%', '3%']);

  const displayName = lang === 'ar' ? profile.fullNameAr || t.name : profile.fullName || t.name;
  const displayRole = lang === 'ar' ? profile.titleAr || t.role : profile.title || t.role;
  const bioList = lang === 'ar'
    ? profile.biographyAr?.length
      ? profile.biographyAr
      : [t.about.bio1, t.about.bio2]
    : profile.biography?.length
      ? profile.biography
      : [t.about.bio1, t.about.bio2];

  useEffect(() => {
    if (!lightboxMedia) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxMedia(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxMedia]);

  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-24 lg:py-32"
    >
      <SectionAmbientCanvas variant="contours" />
      {/* Subtle ambient aurora wash */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute -left-28 top-24 h-[440px] w-[440px] rounded-full blur-[125px]"
        style={{
          background:
            'radial-gradient(circle, rgba(var(--accent-rgb), 0.14) 0%, transparent 72%)',
        }}
      />
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="font-mono text-xs tabular-nums text-[var(--accent-secondary)]">
              {t.about.kicker}
            </p>
            <h2 className="mt-3 text-balance text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
              {lang === 'ar' ? `عن ${displayName}` : `About ${displayName}`}
            </h2>
          </div>

          <div className="inline-flex items-center gap-3 self-start sm:self-end">
            <GeoLogo size={36} animate={false} />
            <div className="text-xs leading-snug text-[var(--ink-muted)]">
              <p className="font-medium text-[var(--ink-primary)]">{t.about.geoaiLabel}</p>
              <p>{lang === 'ar' ? profile.sloganAr || t.slogan : profile.sloganEn || t.slogan}</p>
            </div>
          </div>
        </motion.div>

        {/* Elevated Editorial Magazine Portrait + Bio Split */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch lg:gap-14">
          <motion.div
            ref={portraitWrapRef}
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-5"
          >
            <button
              type="button"
              onClick={() =>
                profile.portraitImage &&
                setLightboxMedia({
                  src: profile.portraitImage,
                  alt: `${displayName} — ${displayRole}`,
                })
              }
              className="group relative flex h-full min-h-[410px] w-full flex-col justify-end overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#020408] text-start shadow-[0_28px_80px_rgba(0,0,0,0.48)] transition-colors duration-300 hover:border-[var(--accent-secondary)]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              {profile.portraitImage && (
                <motion.img
                  style={{ scale: portraitImgScale, y: portraitImgY }}
                  src={profile.portraitImage}
                  alt={`${displayName} — ${displayRole}`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover object-[76%_24%] contrast-[1.07] will-change-transform"
                />
              )}

              {/* Smooth glass light sweep crossing portrait on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/14 to-transparent transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-full"
              />

              {/* Precision corner registration ticks */}
              <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-5 w-5 border-l-2 border-t-2 border-[var(--accent-secondary)]/75 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white opacity-85 backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" />
              </span>

              {/* Museum glass caption plate over soft gradient scrim */}
              <div className="relative z-10 w-full bg-gradient-to-t from-black/94 via-black/62 to-transparent px-6 pb-6 pt-28">
                <p className="font-mono text-[11px] tracking-wide text-[#20D8E8]">
                  {lang === 'ar' ? 'مهندس مساحة · GIS & Remote Sensing' : 'Surveying Engineer · GeoAI'}
                </p>
                <p className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
                  {displayName}
                </p>
                <p className="mt-1 text-xs text-white/75">{displayRole}</p>
              </div>
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.72, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-8 lg:col-span-7"
          >
            <div>
              <p className="font-serif text-2xl italic leading-snug text-[var(--ink-primary)] sm:text-3xl">
                {t.about.quote}
              </p>

              <div className="mt-6 max-w-2xl space-y-4 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                {bioList.map((paragraph, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, delay: 0.14 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-10 border-t border-[var(--border-subtle)] pt-8 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                  {t.about.focusTitle}
                </h3>
                <ul className="mt-4 divide-y divide-[var(--border-subtle)] text-sm text-[var(--ink-secondary)]">
                  {profile.expertise.map((item, idx) => (
                    <motion.li
                      key={item}
                      initial={{ opacity: 0, x: lang === 'ar' ? 12 : -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.42, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                      className="py-2.5 transition-colors hover:text-[var(--ink-primary)]"
                    >
                      {item}
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                  {t.about.stackTitle}
                </h3>
                <ul className="mt-4 divide-y divide-[var(--border-subtle)] text-sm text-[var(--ink-secondary)]">
                  {profile.software.map((tool, idx) => (
                    <motion.li
                      key={tool}
                      initial={{ opacity: 0, x: lang === 'ar' ? 12 : -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.42, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                      className="py-2.5 transition-colors hover:text-[var(--ink-primary)]"
                    >
                      {tool}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4 Core Capability Pillars */}
        <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.titleEn}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.58, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                className="group"
              >
                <SpotlightCard className="h-full rounded-xl">
                  <div className="flex h-full flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors duration-300 group-hover:border-[var(--accent-secondary)]/65">
                    <motion.div
                      whileHover={{ rotate: 8, scale: 1.12 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--accent-secondary)] transition-colors group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--accent-contrast)]"
                    >
                      <Icon className="h-5 w-5" />
                    </motion.div>
                    <h3 className="mt-5 text-base font-semibold text-[var(--ink-primary)]">
                      {lang === 'ar' ? pillar.titleAr : pillar.titleEn}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {lang === 'ar' ? pillar.descAr : pillar.descEn}
                    </p>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        {/* Sleek Interactive Automated Geospatial Pipeline (replaces removed GeoAI green cover image) */}
        <AutomationPipeline />

        <SkillsShowcase />

        {/* Automated Workflow Steps with animated hairline draw-in */}
        <div className="mt-20 border-t border-[var(--border-subtle)] pt-14">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs text-[var(--accent-secondary)]">
                {t.about.workflowKicker}
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
                {t.about.workflowTitle}
              </h3>
            </div>
            <p className="max-w-md text-sm text-[var(--ink-muted)]">
              {t.about.workflowDesc}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="relative pt-5"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--border-subtle)] ${
                    lang === 'ar' ? 'origin-right' : 'origin-left'
                  }`}
                />
                <p className="font-mono text-xs tabular-nums text-[var(--accent-secondary)]">
                  {item.step}
                </p>
                <h4 className="mt-2 text-base font-semibold text-[var(--ink-primary)]">
                  {lang === 'ar' ? item.titleAr : item.titleEn}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {lang === 'ar' ? item.detailAr : item.detailEn}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Experience & Achievements */}
        <div className="mt-20 grid grid-cols-1 gap-12 border-t border-[var(--border-subtle)] pt-14 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
              {t.about.expTitle}
            </h3>
            <div className="mt-6 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {profile.experience.map((item, idx) => (
                <motion.div
                  key={`${item.role}-${idx}`}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.48, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)] sm:col-span-4">
                    {item.period}
                  </p>
                  <div className="sm:col-span-8">
                    <p className="text-base font-semibold text-[var(--ink-primary)]">
                      {item.role}
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--accent-secondary)]">
                      {item.organization}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {item.summary}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
              {t.about.achTitle}
            </h3>
            <div className="mt-6 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {profile.achievements.map((item, idx) => (
                <motion.div
                  key={`${item.title}-${idx}`}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.48, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="py-6"
                >
                  <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                    {item.year}
                  </p>
                  <p className="mt-1.5 text-base font-semibold text-[var(--ink-primary)]">
                    {item.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {item.context}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Click-to-Enlarge Portrait Lightbox */}
      <AnimatePresence>
        {lightboxMedia && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxMedia(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-10"
          >
            <button
              type="button"
              onClick={() => setLightboxMedia(null)}
              aria-label="Close lightbox"
              className="fixed right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white transition-colors hover:bg-white/15"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              src={lightboxMedia.src}
              alt={lightboxMedia.alt}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[94vw] rounded-xl border border-white/15 object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
