import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Film, Globe, Palette, Pencil, Search, X } from 'lucide-react';
import type { MapProject } from '../types/portfolio';
import type { NavSectionId } from './Navbar';
import { THEMES } from '../data/translations';
import { useStudio } from '../context/StudioContext';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: MapProject[];
  onNavigate: (id: NavSectionId) => void;
  onSelectProject: (project: MapProject) => void;
  onOpenEditor: (tab?: 'profile' | 'maps' | 'videos' | 'backup') => void;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  onNavigate,
  onSelectProject,
  onOpenEditor,
}: CommandPaletteProps) {
  const { lang, toggleLang, theme, setTheme, t } = useStudio();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const q = query.trim().toLowerCase();

  const sections: Array<{ id: NavSectionId; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'maps', label: t.nav.maps },
    { id: 'categories', label: t.nav.categories },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
  ];

  const matchedSections = useMemo(
    () => sections.filter((s) => !q || s.label.toLowerCase().includes(q) || s.id.includes(q)),
    [q, lang]
  );

  const matchedThemes = useMemo(
    () =>
      THEMES.filter(
        (th) =>
          !q ||
          th.nameEn.toLowerCase().includes(q) ||
          th.nameAr.includes(q) ||
          th.id.includes(q)
      ),
    [q]
  );

  const matchedProjects = useMemo(
    () =>
      projects
        .filter(
          (p) =>
            !q ||
            p.title.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.plateNumber.includes(q)
        )
        .slice(0, 5),
    [projects, q]
  );

  const nothingFound =
    matchedSections.length === 0 &&
    matchedThemes.length === 0 &&
    matchedProjects.length === 0 &&
    q.length > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation and studio commands"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.cmd.placeholder}
                className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded p-1 text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {/* Quick studio actions */}
              <div className="mb-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEditor('maps');
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-[var(--ink-primary)] transition-colors hover:bg-[var(--border-subtle)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Pencil className="h-4 w-4 text-[var(--accent-secondary)]" />
                    <span>{lang === 'ar' ? 'فتح استوديو التعديل (إضافة / تعديل خرائط)' : 'Open Edit Studio (Maps & Profile)'}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEditor('videos');
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-[var(--ink-primary)] transition-colors hover:bg-[var(--border-subtle)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Film className="h-4 w-4 text-[var(--accent-secondary)]" />
                    <span>{lang === 'ar' ? 'إضافة فيديو إلى العرض الحركي' : 'Add Video to Motion Reel'}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleLang();
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-[var(--ink-primary)] transition-colors hover:bg-[var(--border-subtle)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Globe className="h-4 w-4 text-[var(--accent-secondary)]" />
                    <span>{t.cmd.toggleLang}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                </button>
              </div>

              {matchedSections.length > 0 && (
                <div className="mt-2">
                  <p className="px-3 pb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                    {t.cmd.sections}
                  </p>
                  {matchedSections.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        onNavigate(sec.id);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-[var(--ink-primary)] transition-colors hover:bg-[var(--border-subtle)]"
                    >
                      <span>{sec.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                    </button>
                  ))}
                </div>
              )}

              {matchedThemes.length > 0 && (
                <div className="mt-3">
                  <p className="px-3 pb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                    {t.cmd.themes}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 px-1">
                    {matchedThemes.map((th) => (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => {
                          setTheme(th.id);
                          onClose();
                        }}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                          theme === th.id
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                            : 'text-[var(--ink-primary)] hover:bg-[var(--border-subtle)]'
                        }`}
                      >
                        <Palette className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {lang === 'ar' ? th.nameAr : th.nameEn}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchedProjects.length > 0 && (
                <div className="mt-3">
                  <p className="px-3 pb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                    {t.cmd.maps}
                  </p>
                  {matchedProjects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        onSelectProject(proj);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm text-[var(--ink-primary)] transition-colors hover:bg-[var(--border-subtle)]"
                    >
                      <span className="truncate">
                        <span className="mr-2 font-mono text-xs text-[var(--accent-secondary)]">
                          {proj.plateNumber}
                        </span>
                        {proj.title}
                      </span>
                      <span className="shrink-0 text-xs text-[var(--ink-muted)]">
                        {proj.category}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {nothingFound && (
                <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
                  {t.cmd.noResults}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
