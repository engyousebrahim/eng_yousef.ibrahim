import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { MapProject } from '../types/portfolio';
import { useStudio } from '../context/StudioContext';
import { normalizeVideoUrl } from '../context/PortfolioDataContext';
import { InteractiveMapViewer } from './InteractiveMapViewer';
import { CartographicPlate } from './CartographicPlate';

interface ProjectDetailModalProps {
  project: MapProject;
  allProjects: MapProject[];
  onClose: () => void;
  onSelectProject: (project: MapProject) => void;
}

export function ProjectDetailModal({
  project,
  allProjects,
  onClose,
  onSelectProject,
}: ProjectDetailModalProps) {
  const { lang } = useStudio();

  const currentIndex = useMemo(
    () => allProjects.findIndex((p) => p.id === project.id),
    [allProjects, project.id]
  );

  const prevProject =
    currentIndex > 0 ? allProjects[currentIndex - 1] : allProjects[allProjects.length - 1];
  const nextProject =
    currentIndex < allProjects.length - 1 ? allProjects[currentIndex + 1] : allProjects[0];

  const relatedProjects = useMemo(() => {
    const others = allProjects.filter((p) => p.id !== project.id);
    const sameCategory = others.filter((p) => p.category === project.category);
    const rest = others.filter((p) => p.category !== project.category);
    return [...sameCategory, ...rest].slice(0, 3);
  }, [allProjects, project]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && prevProject) onSelectProject(prevProject);
      if (e.key === 'ArrowRight' && nextProject) onSelectProject(nextProject);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, onSelectProject, prevProject, nextProject]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
    >
      {/* Sticky top bar */}
      <div className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-nav)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-6 lg:px-10">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className={`h-4 w-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            <span>{lang === 'ar' ? 'العودة للبورتفوليو' : 'Back to Portfolio'}</span>
          </button>

          <span className="hidden truncate font-mono text-xs tabular-nums text-[var(--ink-muted)] sm:inline">
            Plate {project.plateNumber} · {project.category}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project view"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-secondary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <motion.div
        key={project.id}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-[1280px] px-6 py-10 lg:px-10 lg:py-14"
      >
        <div className="max-w-3xl">
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)]">
            <span className="font-mono tabular-nums text-[var(--accent-secondary)]">
              Plate {project.plateNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
            {project.location && (
              <>
                <span aria-hidden="true">·</span>
                <span>{project.location}</span>
              </>
            )}
            {project.year && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{project.year}</span>
              </>
            )}
          </p>

          <h1
            id="project-detail-title"
            className="mt-3 text-balance text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-tight tracking-[-0.025em] text-[var(--ink-primary)]"
          >
            {project.title}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)]">
            {project.description}
          </p>
        </div>

        <div className="mt-10" dir="ltr">
          <InteractiveMapViewer project={project} />
          <p className="mt-3 text-xs text-[var(--ink-muted)]">
            {lang === 'ar'
              ? 'استخدم أزرار التكبير أو عجلة الماوس أو السحب لفحص تفاصيل اللوحة بدقة كاملة.'
              : project.isTemplateSlot
                ? 'This frame is ready for your original map export. Double-click or use the controls above to zoom, pan, or view fullscreen.'
                : 'Static high-resolution map export preserving original projection, labels, and legend.'}
          </p>
        </div>

        {project.videoUrl && (() => {
          const media = normalizeVideoUrl(project.videoUrl);
          return (
            <div className="mt-10 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-black shadow-xl" dir="ltr">
              <div className="aspect-[16/9] w-full">
                {media.kind === 'embed' ? (
                  <iframe
                    src={media.url}
                    title={project.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : (
                  <video
                    src={media.url}
                    controls
                    playsInline
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
            </div>
          );
        })()}

        <div className="mt-14 grid grid-cols-1 gap-12 border-t border-[var(--border-subtle)] pt-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-7">
            <div>
              <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                {lang === 'ar' ? 'نظرة عامة' : 'Project Overview'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                {project.description}
              </p>
            </div>

            {project.methodology && (
              <div>
                <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                  {lang === 'ar' ? 'المنهجية التحليلية' : 'Analytical Methodology'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                  {project.methodology}
                </p>
              </div>
            )}

            {project.cartographicNotes && (
              <div>
                <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                  {lang === 'ar' ? 'التصميم الكارتوجرافي' : 'Cartographic Design'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                  {project.cartographicNotes}
                </p>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5">
            <dl className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
              <div className="grid grid-cols-3 gap-4 py-4">
                <dt className="text-[var(--ink-muted)]">
                  {lang === 'ar' ? 'التصنيف' : 'Category'}
                </dt>
                <dd className="col-span-2 text-[var(--ink-primary)]">{project.category}</dd>
              </div>

              <div className="grid grid-cols-3 gap-4 py-4">
                <dt className="text-[var(--ink-muted)]">
                  {lang === 'ar' ? 'الموقع' : 'Location'}
                </dt>
                <dd className="col-span-2 text-[var(--ink-primary)]">
                  {project.location ?? (lang === 'ar' ? 'غير محدد' : 'Not specified')}
                </dd>
              </div>

              {project.year && (
                <div className="grid grid-cols-3 gap-4 py-4">
                  <dt className="text-[var(--ink-muted)]">
                    {lang === 'ar' ? 'السنة' : 'Year'}
                  </dt>
                  <dd className="col-span-2 font-mono tabular-nums text-[var(--ink-primary)]">
                    {project.year}
                  </dd>
                </div>
              )}

              {project.dataSources && project.dataSources.length > 0 && (
                <div className="grid grid-cols-3 gap-4 py-4">
                  <dt className="text-[var(--ink-muted)]">
                    {lang === 'ar' ? 'مصادر البيانات' : 'Data Sources'}
                  </dt>
                  <dd className="col-span-2 space-y-1 text-[var(--ink-primary)]">
                    {project.dataSources.map((s) => (
                      <div key={s}>{s}</div>
                    ))}
                  </dd>
                </div>
              )}

              {project.software && project.software.length > 0 && (
                <div className="grid grid-cols-3 gap-4 py-4">
                  <dt className="text-[var(--ink-muted)]">
                    {lang === 'ar' ? 'الأدوات' : 'Tools'}
                  </dt>
                  <dd className="col-span-2 text-[var(--ink-primary)]">
                    {project.software.join(' · ')}
                  </dd>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4 py-4">
                <dt className="text-[var(--ink-muted)]">
                  {lang === 'ar' ? 'كلمات مفتاحية' : 'Keywords'}
                </dt>
                <dd className="col-span-2 text-[var(--ink-secondary)]">
                  {project.tags.join(' · ')}
                </dd>
              </div>
            </dl>
          </aside>
        </div>

        {/* Previous / Next navigation */}
        <nav className="mt-14 grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-8 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSelectProject(prevProject)}
            className="group flex flex-col items-start rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-start transition-colors hover:border-[var(--accent-primary)]"
          >
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <ArrowLeft className="h-3.5 w-3.5" />
              {lang === 'ar' ? 'اللوحة السابقة' : 'Previous Plate'}
            </span>
            <span className="mt-2 text-base font-semibold text-[var(--ink-primary)]">
              {prevProject.title}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectProject(nextProject)}
            className="group flex flex-col items-end rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-end transition-colors hover:border-[var(--accent-primary)]"
          >
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              {lang === 'ar' ? 'اللوحة التالية' : 'Next Plate'}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="mt-2 text-base font-semibold text-[var(--ink-primary)]">
              {nextProject.title}
            </span>
          </button>
        </nav>

        {relatedProjects.length > 0 && (
          <section className="mt-20 border-t border-[var(--border-subtle)] pt-12">
            <h2 className="text-xl font-semibold text-[var(--ink-primary)]">
              {lang === 'ar' ? 'خرائط مشابهة' : 'Related Maps'}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {relatedProjects.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectProject(rel)}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-start transition-colors hover:border-[var(--accent-primary)]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
                      <CartographicPlate
                        project={rel}
                        preserveFullFrame={Boolean(rel.image)}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-xs text-[var(--ink-muted)]">{rel.category}</p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-[var(--ink-primary)]">
                        {rel.title}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] group-hover:text-[var(--accent-secondary)]" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </motion.div>
    </motion.div>
  );
}
