import { useStudio } from '../context/StudioContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { GeoLogo } from './GeoLogo';
import type { NavSectionId } from './Navbar';

interface FooterProps {
  onNavigate: (id: NavSectionId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { lang, t } = useStudio();
  const { profile } = usePortfolioData();
  const year = new Date().getFullYear();

  const displayName = lang === 'ar' ? profile.fullNameAr || t.name : profile.fullName || t.name;
  const displayRole = lang === 'ar' ? profile.titleAr || t.role : profile.title || t.role;
  const displayManifesto = lang === 'ar' ? profile.manifestoAr || t.manifesto : profile.manifesto || t.manifesto;

  const navLabels: Record<NavSectionId, string> = {
    home: t.nav.home,
    maps: t.nav.maps,
    categories: t.nav.categories,
    about: t.nav.about,
    contact: t.nav.contact,
  };

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] pb-24 pt-14 sm:pb-16">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-3.5">
              <GeoLogo size={32} animate={false} />
              <p className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                {displayName}
              </p>
            </div>
            <p className="mt-3 max-w-md font-serif text-base italic text-[var(--ink-muted)]">
              “{displayManifesto}”
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-6 text-sm text-[var(--ink-muted)]">
            {(['home', 'maps', 'categories', 'about', 'contact'] as NavSectionId[]).map((id) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(id);
                }}
                className="transition-colors hover:text-[var(--ink-primary)]"
              >
                {navLabels[id]}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p className="tabular-nums">
            © {year} {displayName}. {t.footer.rights}
          </p>
          <p>{displayRole}</p>
        </div>
      </div>
    </footer>
  );
}
