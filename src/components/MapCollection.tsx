import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, FolderOpen, LayoutGrid, Rows3, Search, X } from 'lucide-react';
import type { MapCategory, MapProject } from '../types/portfolio';
import { MAP_CATEGORIES } from '../data/projects';
import { useStudio } from '../context/StudioContext';
import { CartographicPlate } from './CartographicPlate';
import { SpotlightCard } from './SpotlightCard';

type SortOption = 'plate' | 'featured' | 'title' | 'year';
type ViewMode = 'grid' | 'editorial';

interface MapCollectionProps {
  projects: MapProject[];
  onSelectProject: (project: MapProject) => void;
  onOpenBulkImport?: () => void;
}

export function MapCollection({
  projects,
  onSelectProject,
  onOpenBulkImport,
}: MapCollectionProps) {
  const { lang, t } = useStudio();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<MapCategory | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('plate');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [visibleCount, setVisibleCount] = useState(12);
  const awaitingImagesCount = useMemo(
    () => projects.filter((p) => !p.image).length,
    [projects]
  );

  const availableCategories = useMemo(() => {
    const present = new Set(projects.map((p) => p.category));
    return MAP_CATEGORIES.filter((c) => present.has(c));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matched = projects.filter((project) => {
      if (activeCategory !== 'All' && project.category !== activeCategory) return false;
      if (!query) return true;
      return (
        project.title.toLowerCase().includes(query) ||
        project.category.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        (project.location ?? '').toLowerCase().includes(query) ||
        project.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'featured') {
        if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
        return a.plateNumber.localeCompare(b.plateNumber);
      }
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'year') return (b.year ?? 0) - (a.year ?? 0);
      return a.plateNumber.localeCompare(b.plateNumber);
    });
  }, [projects, searchQuery, activeCategory, sortBy]);

  const visibleProjects = filteredProjects.slice(0, visibleCount);
  const hasMore = filteredProjects.length > visibleCount;

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setSortBy('plate');
    setVisibleCount(12);
  };

  return (
    <section
      id="categories"
      className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-alt)] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="font-mono text-xs tabular-nums text-[var(--accent-secondary)]">
              {t.collection.kicker}
            </p>
            <h2 className="mt-3 text-balance text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
              {t.collection.title}
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            {t.collection.desc}
          </p>
        </motion.div>

        {awaitingImagesCount > 0 && onOpenBulkImport && (
          <div className="mt-8 flex flex-col gap-3 rounded-xl border border-[var(--accent-secondary)]/35 bg-[var(--bg-surface)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
              {lang === 'ar'
                ? `تم تجهيز ${projects.length} لوحة بأسماء خرائطك الفعلية — اضغط «رفع مجلد الخرائط» واختر Desktop\\map لربط كل الصور تلقائياً (أو اربط مستودع GitHub).`
                : `${projects.length} plates are pre-indexed from your map list (${awaitingImagesCount} awaiting image files). Select your Desktop\\map folder or sync GitHub to populate every image automatically.`}
            </p>
            <button
              type="button"
              onClick={onOpenBulkImport}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
            >
              <FolderOpen className="h-4 w-4" />
              <span>{lang === 'ar' ? 'رفع مجلد الخرائط' : 'Upload Map Folder'}</span>
            </button>
          </div>
        )}

        {/* Toolbar */}
        <div className="mt-12 flex flex-col gap-4 border-y border-[var(--border-subtle)] py-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.collection.searchPlaceholder}
              aria-label={t.collection.searchPlaceholder}
              className="h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] ps-10 pe-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
            <label className="inline-flex items-center gap-2.5 text-xs text-[var(--ink-muted)]">
              <span className="whitespace-nowrap">{t.collection.sortLabel}</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--ink-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="plate">{t.collection.sortPlate}</option>
                <option value="featured">{t.collection.sortFeatured}</option>
                <option value="title">{t.collection.sortTitle}</option>
                <option value="year">{t.collection.sortYear}</option>
              </select>
            </label>

            <div
              role="group"
              className="inline-flex items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded px-3 text-xs font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>{t.collection.grid}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('editorial')}
                aria-pressed={viewMode === 'editorial'}
                className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded px-3 text-xs font-medium transition-colors ${
                  viewMode === 'editorial'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Rows3 className="h-3.5 w-3.5" />
                <span>{t.collection.editorial}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div role="tablist" className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'All'}
            onClick={() => setActiveCategory('All')}
            className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeCategory === 'All'
                ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                : 'bg-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {t.collection.allPlates}
          </button>

          {availableCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'bg-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-[var(--ink-muted)]">
          <p className="font-mono tabular-nums">
            {t.collection.showing} {filteredProjects.length} {t.collection.of}{' '}
            {projects.length} {t.collection.plates}
          </p>
          {(activeCategory !== 'All' || searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[var(--accent-secondary)] hover:opacity-80"
            >
              {t.collection.reset}
            </button>
          )}
        </div>

        <AnimatePresence mode="popLayout">
          {filteredProjects.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-10 flex flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-20 text-center"
            >
              <p className="text-lg font-medium text-[var(--ink-primary)]">
                {t.collection.emptyTitle}
              </p>
              <p className="mt-2 max-w-md text-sm text-[var(--ink-muted)]">
                {t.collection.emptyDesc}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-md bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)]"
              >
                {t.collection.showAll}
              </button>
            </motion.div>
          ) : viewMode === 'grid' ? (
            <motion.div
              key="grid"
              layout
              className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {visibleProjects.map((project) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex"
                >
                  <SpotlightCard className="flex h-full w-full flex-col rounded-xl">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-start transition-colors duration-200 hover:border-[var(--accent-primary)]"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]">
                          <CartographicPlate
                            project={project}
                            preserveFullFrame={Boolean(project.image)}
                          />
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--ink-muted)]">
                            <span className="font-mono tabular-nums text-[var(--accent-secondary)]">
                              {project.plateNumber}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{project.category}</span>
                          </p>
                          <h3 className="mt-2 text-base font-semibold tracking-[-0.01em] text-[var(--ink-primary)]">
                            {project.title}
                          </h3>
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                            {project.description}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs font-medium text-[var(--ink-secondary)]">
                          <span>
                            {project.location ?? (project.year ? String(project.year) : t.collection.inspect)}
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-secondary)]" />
                        </div>
                      </div>
                    </button>
                  </SpotlightCard>
                </motion.article>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="editorial"
              layout
              className="mt-8 flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]"
            >
              {visibleProjects.map((project) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="group"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="grid w-full grid-cols-1 items-center gap-6 py-8 text-start lg:grid-cols-12 lg:gap-10"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] lg:col-span-5">
                      <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                        <CartographicPlate
                          project={project}
                          preserveFullFrame={Boolean(project.image)}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col justify-between lg:col-span-7">
                      <p className="flex flex-wrap items-center gap-x-2.5 text-xs text-[var(--ink-muted)]">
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
                      </p>

                      <h3 className="mt-3 text-2xl font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
                        {project.title}
                      </h3>

                      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                        {project.description}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                        <span className="text-xs text-[var(--ink-muted)]">
                          {project.tags.join(' · ')}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-secondary)]">
                          <span>{t.collection.openProject}</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </button>
                </motion.article>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 12)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-secondary)]"
            >
              {lang === 'ar'
                ? `عرض المزيد (${filteredProjects.length - visibleCount} متبقية)`
                : `Load More Plates (${filteredProjects.length - visibleCount} remaining)`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
