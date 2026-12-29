import { motion } from 'framer-motion';
import { Globe, Pencil, Search } from 'lucide-react';
import { THEMES } from '../data/translations';
import { useStudio } from '../context/StudioContext';

interface StudioDockProps {
  onOpenCommand: () => void;
  onOpenEditor: () => void;
}

/**
 * Compact floating dock for live EN/AR switching, 4 cartographic color themes,
 * discreet Edit Studio access, and quick keyboard command search.
 */
export function StudioDock({ onOpenCommand, onOpenEditor }: StudioDockProps) {
  const { lang, toggleLang, theme, setTheme, t } = useStudio();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-5 left-5 z-30 flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-nav)] px-2.5 py-1.5 shadow-xl backdrop-blur-md"
      role="region"
      aria-label="Studio controls"
    >
      {/* EN / AR switch */}
      <button
        type="button"
        onClick={toggleLang}
        aria-label={lang === 'en' ? 'Switch to Arabic' : 'Switch to English'}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--border-subtle)]"
      >
        <Globe className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
        <span>{lang === 'en' ? 'عربي' : 'EN'}</span>
      </button>

      <span aria-hidden="true" className="h-4 w-px bg-[var(--border-strong)]" />

      {/* 4 Theme Swatches */}
      <div className="flex items-center gap-1" role="group" aria-label={t.dock.theme}>
        {THEMES.map((item) => {
          const active = theme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTheme(item.id)}
              title={lang === 'ar' ? item.nameAr : item.nameEn}
              aria-label={lang === 'ar' ? item.nameAr : item.nameEn}
              aria-pressed={active}
              className={`relative flex h-7 w-7 items-center justify-center rounded-full transition-transform hover:scale-110 ${
                active ? 'ring-2 ring-[var(--accent-secondary)] ring-offset-1 ring-offset-[var(--bg-surface)]' : ''
              }`}
            >
              <span
                className="h-4 w-4 rounded-full border border-white/25"
                style={{
                  background: `linear-gradient(135deg, ${item.canvas} 45%, ${item.swatch} 55%)`,
                }}
              />
            </button>
          );
        })}
      </div>

      <span aria-hidden="true" className="h-4 w-px bg-[var(--border-strong)]" />

      {/* Live Edit Studio */}
      <button
        type="button"
        onClick={onOpenEditor}
        title={lang === 'ar' ? 'تعديل البورتفوليو (Ctrl+Shift+E)' : 'Edit Portfolio (Ctrl+Shift+E)'}
        aria-label={lang === 'ar' ? 'تعديل البورتفوليو' : 'Edit Portfolio'}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium text-[var(--accent-secondary)] transition-colors hover:bg-[var(--border-subtle)]"
      >
        <Pencil className="h-3.5 w-3.5" />
        <span>{lang === 'ar' ? 'تعديل' : 'Edit'}</span>
      </button>

      <span aria-hidden="true" className="hidden h-4 w-px bg-[var(--border-strong)] sm:block" />

      {/* Quick Command Search */}
      <button
        type="button"
        onClick={onOpenCommand}
        aria-label={t.dock.command}
        className="hidden h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--border-subtle)] hover:text-[var(--ink-primary)] sm:inline-flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="font-mono text-[11px]">Ctrl K</span>
      </button>
    </motion.div>
  );
}
