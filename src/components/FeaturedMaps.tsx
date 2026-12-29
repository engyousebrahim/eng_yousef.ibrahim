import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { MapProject } from '../types/portfolio';
import { useStudio } from '../context/StudioContext';
import { CartographicPlate } from './CartographicPlate';
import { SpotlightCard } from './SpotlightCard';

interface FeaturedMapsProps {
  projects: MapProject[];
  onSelectProject: (project: MapProject) => void;
}

export function FeaturedMaps({ projects, onSelectProject }: FeaturedMapsProps) {
  const { t } = useStudio();
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  if (featured.length === 0) return null;

  return (
    <section
      id="maps"
      className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="font-mono text-xs tabular-nums text-[var(--accent-secondary)]">
              {t.featured.kicker}
            </p>
            <h2 className="mt-3 text-balance text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
              {t.featured.title}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            {t.featured.desc}
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {featured.map((project, index) => {
            const isPrimary = index === 0;
            const isSecond = index === 1;
            const isThird = index === 2;

            const colSpan = isPrimary
              ? 'lg:col-span-7'
              : isSecond
                ? 'lg:col-span-5'
                : isThird
                  ? 'lg:col-span-5'
                  : 'lg:col-span-7';

            const frameAspect = isPrimary
              ? 'aspect-[16/10]'
              : isSecond
                ? 'aspect-[4/3] lg:aspect-[5/4]'
                : isThird
                  ? 'aspect-[4/3]'
                  : 'aspect-[16/10]';

            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.65,
                  delay: (index % 2) * 0.09,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`${colSpan} group flex flex-col`}
              >
                <SpotlightCard className="flex h-full flex-col rounded-xl">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-start transition-colors duration-200 hover:border-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <div className={`relative w-full overflow-hidden ${frameAspect}`}>
                      <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]">
                        <CartographicPlate
                          project={project}
                          preserveFullFrame={Boolean(project.image)}
                        />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6 lg:p-7">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)]">
                          <span className="font-mono tabular-nums text-[var(--accent-secondary)]">
                            {project.plateNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          {project.location && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{project.location}</span>
                            </>
                          )}
                        </div>

                        <h3 className="mt-2.5 text-xl font-semibold tracking-[-0.015em] text-[var(--ink-primary)] lg:text-2xl">
                          {project.title}
                        </h3>

                        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">
                          {project.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-sm font-medium text-[var(--ink-primary)]">
                        <span className="transition-colors group-hover:text-[var(--accent-secondary)]">
                          {t.featured.cta}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-secondary)]" />
                      </div>
                    </div>
                  </button>
                </SpotlightCard>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
