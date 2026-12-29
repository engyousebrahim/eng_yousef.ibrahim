import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { useStudio } from '../context/StudioContext';

export type NavSectionId = 'home' | 'maps' | 'categories' | 'about' | 'contact';

interface NavbarProps {
  activeSection: NavSectionId;
  onNavigate: (id: NavSectionId) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const { lang, t } = useStudio();
  const { profile } = usePortfolioData();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const displayName = lang === 'ar' ? profile.fullNameAr || t.name : profile.fullName || t.name;

  const navItems: Array<{ id: NavSectionId; label: string; href: string }> = [
    { id: 'home', label: t.nav.home, href: '#home' },
    { id: 'maps', label: t.nav.maps, href: '#maps' },
    { id: 'categories', label: t.nav.categories, href: '#categories' },
    { id: 'about', label: t.nav.about, href: '#about' },
    { id: 'contact', label: t.nav.contact, href: '#contact' },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: NavSectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-[var(--border-subtle)] bg-[var(--bg-nav)] backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:h-[74px] lg:px-10">
        {/* Zone 1: Portrait icon + single-line wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="group inline-flex shrink-0 items-center gap-3 whitespace-nowrap text-base font-semibold tracking-tight text-[var(--ink-primary)] transition-opacity hover:opacity-90 sm:text-lg"
        >
          {profile.portraitImage && (
            <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[var(--accent-secondary)] bg-[#020408] transition-transform duration-200 group-hover:scale-105">
              <img
                src={profile.portraitImage}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-[78%_28%]"
              />
            </span>
          )}
          <span>{displayName}</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`relative shrink-0 whitespace-nowrap py-1.5 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[var(--accent-secondary)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href="#categories"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('categories');
            }}
            className="hidden shrink-0 whitespace-nowrap rounded-md bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold tracking-wide text-[var(--accent-contrast)] transition-opacity duration-150 hover:opacity-90 md:inline-flex"
          >
            {t.nav.exploreCta}
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-strong)] text-[var(--ink-primary)] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 pb-6 pt-3 md:hidden"
          >
            <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.id);
                    }}
                    className={`flex min-h-[44px] items-center justify-between text-base font-medium ${
                      isActive ? 'text-[var(--accent-secondary)]' : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
            <a
              href="#categories"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('categories');
              }}
              className="mt-5 flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)]"
            >
              {t.nav.exploreCta}
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
