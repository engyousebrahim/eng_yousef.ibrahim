import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import type { MapProject, PlateStyle } from '../types/portfolio';
import { useStudio } from '../context/StudioContext';
import { CartographicPlate } from './CartographicPlate';
import { SectionAmbientCanvas } from './SectionAmbientCanvas';

interface FeaturedCaseStudyProps {
  project: MapProject;
  onInspect: (project: MapProject) => void;
}

export function FeaturedCaseStudy({ project, onInspect }: FeaturedCaseStudyProps) {
  const { t } = useStudio();
  const [activeMode, setActiveMode] = useState<'compare' | PlateStyle>('compare');
  const [sliderPos, setSliderPos] = useState(52);

  const modes: Array<{ id: 'compare' | PlateStyle; label: string }> = [
    { id: 'compare', label: t.caseStudy.compareTab },
    { id: 'contour', label: t.caseStudy.contourTab },
    { id: 'spectral', label: t.caseStudy.spectralTab },
    { id: 'watershed', label: t.caseStudy.watershedTab },
  ];

  const previewProject: MapProject =
    activeMode === 'compare' ? project : { ...project, plateStyle: activeMode };

  return (
    <section
      aria-label={t.caseStudy.title}
      className="relative overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-alt)] py-24 lg:py-32"
    >
      <SectionAmbientCanvas variant="contours" />
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-xs tabular-nums text-[var(--accent-secondary)]">
              {t.caseStudy.kicker}
            </p>
            <h2 className="mt-3 text-balance text-[clamp(1.85rem,3.3vw,2.85rem)] font-semibold leading-tight tracking-[-0.025em] text-[var(--ink-primary)]">
              {t.caseStudy.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {t.caseStudy.desc}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onInspect(project)}
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-secondary)] lg:self-end"
          >
            <span>{t.caseStudy.openBtn}</span>
            <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-secondary)]" />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:px-6">
            <div role="tablist" className="flex flex-wrap items-center gap-1.5">
              {modes.map((m) => {
                const active = activeMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveMode(m.id)}
                    className={`relative min-h-[36px] whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active ? 'text-[var(--accent-contrast)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="case-study-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[var(--accent-primary)]"
                      />
                    )}
                    <span className="relative z-10">{m.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
              {activeMode === 'compare'
                ? `${t.caseStudy.split} ${sliderPos}%`
                : t.caseStudy.previewMode}
            </span>
          </div>

          <div
            dir="ltr"
            className="relative aspect-[16/9] w-full max-h-[540px] select-none overflow-hidden bg-[#060C18]"
          >
            {activeMode === 'compare' ? (
              <>
                <div className="absolute inset-0">
                  <CartographicPlate
                    project={previewProject}
                    imageSrc={project.afterImage}
                    comparisonVariant="after"
                    preserveFullFrame={Boolean(project.afterImage)}
                    showSlotCaption={false}
                  />
                </div>
                <div
                  className="absolute inset-0"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <CartographicPlate
                    project={previewProject}
                    imageSrc={project.beforeImage}
                    comparisonVariant="before"
                    preserveFullFrame={Boolean(project.beforeImage)}
                    showSlotCaption={false}
                  />
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-[2px] bg-[var(--accent-secondary)]"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--accent-secondary)] bg-[#080F1C]/92 text-[#F4F7FB]">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                </div>

                <div className="pointer-events-none absolute left-4 top-4 rounded bg-[#080F1C]/84 px-3 py-1 font-mono text-[11px] text-[#F4F7FB]">
                  {t.caseStudy.baseline}
                </div>
                <div className="pointer-events-none absolute right-4 top-4 rounded bg-[#080F1C]/84 px-3 py-1 font-mono text-[11px] text-[#20D8E8]">
                  {t.caseStudy.comparison}
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Drag to compare baseline and follow-up map layers"
                  className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                />
              </>
            ) : (
              <CartographicPlate
                project={previewProject}
                preserveFullFrame={Boolean(previewProject.image)}
                showSlotCaption
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-5 sm:grid-cols-3 sm:gap-6">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">{t.caseStudy.metaTypeLabel}</p>
              <p className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                {t.caseStudy.metaTypeVal}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--ink-muted)]">{t.caseStudy.metaMediaLabel}</p>
              <p className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                {t.caseStudy.metaMediaVal}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--ink-muted)]">{t.caseStudy.metaStatusLabel}</p>
              <p className="mt-1 text-sm font-medium text-[var(--accent-secondary)]">
                {t.caseStudy.metaStatusVal}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
