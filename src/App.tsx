import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import type { MapProject } from './types/portfolio';
import { StudioProvider, useStudio } from './context/StudioContext';
import { PortfolioDataProvider, usePortfolioData } from './context/PortfolioDataContext';
import { GeoLoader } from './components/GeoLoader';
import { Navbar, type NavSectionId } from './components/Navbar';
import { ScrollProgress } from './components/ScrollProgress';
import { Hero } from './components/Hero';
import { DisciplineMarquee } from './components/DisciplineMarquee';
import { GeospatialShowreel } from './components/GeospatialShowreel';
import { FeaturedCaseStudy } from './components/FeaturedCaseStudy';
import { FeaturedMaps } from './components/FeaturedMaps';
import { MapCollection } from './components/MapCollection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { BackToTop } from './components/BackToTop';
import { StudioDock } from './components/StudioDock';
import { CommandPalette } from './components/CommandPalette';
import { PortfolioEditor } from './components/PortfolioEditor';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { CursorAura } from './components/CursorAura';

const SECTION_IDS: NavSectionId[] = ['home', 'maps', 'categories', 'about', 'contact'];

function PortfolioShell() {
  const { lang, t } = useStudio();
  const { profile, projects } = usePortfolioData();
  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [editorState, setEditorState] = useState<{
    open: boolean;
    tab: 'profile' | 'maps' | 'videos' | 'backup';
  }>({ open: false, tab: 'maps' });

  const selectedProject = selectedProjectId
    ? projects.find((p) => p.id === selectedProjectId) ?? null
    : null;

  const flagshipProject =
    projects.find((p) => p.id === 'plate-02-remote-sensing') ??
    projects.find((p) => p.featured) ??
    projects[0];

  const displayName = lang === 'ar' ? profile.fullNameAr || t.name : profile.fullName || t.name;

  useEffect(() => {
    document.title = selectedProject
      ? `${selectedProject.title} — ${displayName}`
      : `${displayName} — GIS & Cartography Portfolio`;
  }, [selectedProject, displayName]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setEditorState((prev) => ({ open: !prev.open, tab: prev.tab }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/map/')) {
        const slug = hash.replace('#/map/', '').trim();
        setSelectedProjectId(slug);
      } else if (!hash.startsWith('#/')) {
        setSelectedProjectId(null);
      }
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      { rootMargin: '-25% 0px -50% 0px', threshold: [0.15, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleNavigate = useCallback((id: NavSectionId) => {
    setSelectedProjectId(null);
    if (window.location.hash.startsWith('#/map/')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveSection(id);
  }, []);

  const handleWatchReel = useCallback(() => {
    const target = document.getElementById('motion-reel');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectProject = useCallback((project: MapProject) => {
    setSelectedProjectId(project.id);
    window.history.replaceState(null, '', `#/map/${project.id}`);
  }, []);

  const handleCloseProject = useCallback(() => {
    setSelectedProjectId(null);
    window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const openEditor = useCallback((tab: 'profile' | 'maps' | 'videos' | 'backup' = 'maps') => {
    setEditorState({ open: true, tab });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-300">
        <CursorAura />
        <GeoLoader />
        <ScrollProgress />
        <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

        <main>
          <Hero
            onExploreMaps={() => handleNavigate('categories')}
            onViewProjects={() => handleNavigate('maps')}
            onWatchReel={handleWatchReel}
          />

          <DisciplineMarquee />

          {/* Unified cinema stage: user videos + 6 auto-playing 60fps Canvas scenes */}
          <div id="motion-reel">
            <GeospatialShowreel onAddVideo={() => openEditor('videos')} />
          </div>

          {flagshipProject && (
            <FeaturedCaseStudy
              project={flagshipProject}
              onInspect={handleSelectProject}
            />
          )}

          <FeaturedMaps
            projects={projects}
            onSelectProject={handleSelectProject}
          />

          <MapCollection
            projects={projects}
            onSelectProject={handleSelectProject}
            onOpenBulkImport={() => openEditor('maps')}
          />

          <AboutSection />

          <ContactSection />
        </main>

        <Footer onNavigate={handleNavigate} />
        <StudioDock
          onOpenCommand={() => setCommandOpen(true)}
          onOpenEditor={() => openEditor('maps')}
        />
        <BackToTop />

        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          projects={projects}
          onNavigate={handleNavigate}
          onSelectProject={handleSelectProject}
          onOpenEditor={openEditor}
        />

        <PortfolioEditor
          open={editorState.open}
          initialTab={editorState.tab}
          onClose={() => setEditorState((prev) => ({ ...prev, open: false }))}
        />

        <AnimatePresence>
          {selectedProject && (
            <ProjectDetailModal
              project={selectedProject}
              allProjects={projects}
              onClose={handleCloseProject}
              onSelectProject={handleSelectProject}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <StudioProvider>
      <PortfolioDataProvider>
        <PortfolioShell />
      </PortfolioDataProvider>
    </StudioProvider>
  );
}
