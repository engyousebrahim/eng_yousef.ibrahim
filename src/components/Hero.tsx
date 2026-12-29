import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowRight,
  ChevronDown,
  Film,
  MessageCircle,
  Pause,
  Play,
} from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { useStudio } from '../context/StudioContext';
import {
  AmbientBackgroundVideo,
  BG_FILMS,
  type BgFilmMode,
} from './AmbientBackgroundVideo';
import { GeoLogo } from './GeoLogo';

interface HeroProps {
  onExploreMaps: () => void;
  onViewProjects: () => void;
  onWatchReel: () => void;
}

const FOCUS_EN = [
  'Cartographic Design & Atlas Layouts',
  'Remote Sensing & Thermal LST',
  'GeoAI & Automated Python Pipelines',
  'Surveying & Watershed Analysis',
];

const FOCUS_AR = [
  'التصميم الكارتوجرافي وإخراج الخرائط',
  'الاستشعار عن بُعد وتحليل LST الحراري',
  'GeoAI وأتمتة المعالجة بـ Python',
  'هندسة المساحة وتحليل الأحواض المائية',
];

const FILM_CYCLE_MS = 8500;

export function Hero({ onExploreMaps, onViewProjects, onWatchReel }: HeroProps) {
  const { t, lang } = useStudio();
  const { profile } = usePortfolioData();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [focusIdx, setFocusIdx] = useState(0);
  const [bgPlaying, setBgPlaying] = useState(true);
  const [manualFilm, setManualFilm] = useState<BgFilmMode | null>(null);
  const [autoFilmIdx, setAutoFilmIdx] = useState(0);
  const [filmProgress, setFilmProgress] = useState(0);

  const hasCustomBg = Boolean(profile.heroBgVideoUrl);
  const activeBgMode: BgFilmMode = useMemo(() => {
    if (manualFilm === 'custom' && hasCustomBg) return 'custom';
    if (manualFilm && manualFilm !== 'custom') return manualFilm;
    if (hasCustomBg) return 'custom';
    return BG_FILMS[autoFilmIdx].id;
  }, [manualFilm, hasCustomBg, autoFilmIdx]);

  const displayName = lang === 'ar' ? profile.fullNameAr || t.name : profile.fullName || t.name;
  const displayRole = lang === 'ar' ? profile.titleAr || t.role : profile.title || t.role;
  const displaySlogan = lang === 'ar' ? profile.sloganAr || t.slogan : profile.sloganEn || t.slogan;
  const displayIntro = lang === 'ar' ? profile.heroIntroAr || t.heroIntro : profile.heroIntro || t.heroIntro;
  const displayManifesto = lang === 'ar' ? profile.manifestoAr || t.manifesto : profile.manifesto || t.manifesto;
  const displayMotto = lang === 'ar' ? profile.mottoAr || t.motto : profile.mottoEn || t.motto;

  const focusItems = lang === 'ar' ? FOCUS_AR : FOCUS_EN;

  // Cycle rotating specialty line
  useEffect(() => {
    const id = window.setInterval(() => {
      setFocusIdx((prev) => (prev + 1) % focusItems.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [focusItems.length]);

  // Smooth auto-cycling background video scenes when not pinned on custom video
  useEffect(() => {
    if (!bgPlaying || activeBgMode === 'custom') return;
    const step = 100;
    const id = window.setInterval(() => {
      setFilmProgress((prev) => {
        const next = prev + (step / FILM_CYCLE_MS) * 100;
        if (next >= 100) {
          setManualFilm(null);
          setAutoFilmIdx((i) => (i + 1) % BG_FILMS.length);
          return 0;
        }
        return next;
      });
    }, step);
    return () => window.clearInterval(id);
  }, [bgPlaying, activeBgMode]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.16]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

  const handleTiltMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 15, ry: nx * 15 });
  };

  const selectFilm = (id: BgFilmMode) => {
    setManualFilm(id);
    const idx = BG_FILMS.findIndex((f) => f.id === id);
    if (idx >= 0) setAutoFilmIdx(idx);
    setFilmProgress(0);
  };

  const disciplines =
    lang === 'ar'
      ? ['الخرائط الرقمية', 'التحليل المكاني', 'الاستشعار عن بُعد', 'GeoAI']
      : profile.disciplines;

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[var(--bg-canvas)] pt-24 pb-14 lg:pt-28 lg:pb-16"
    >
      {/* Full-bleed switchable background video stage (4 built-in 3x Retina films + custom MP4/WebM) */}
      <motion.div
        aria-hidden="true"
        style={{ scale: bgScale, y: bgY }}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <AmbientBackgroundVideo
          mode={activeBgMode}
          playing={bgPlaying}
          customVideoUrl={profile.heroBgVideoUrl}
        />
      </motion.div>

      {/* Silky ambient GPU aurora glow orbs behind the portrait & heading */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute -top-24 right-[-10%] h-[560px] w-[560px] rounded-full blur-[115px]"
        style={{
          background:
            'radial-gradient(circle, rgba(var(--accent-rgb), 0.25) 0%, rgba(var(--accent2-rgb), 0.1) 55%, transparent 75%)',
        }}
      />
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute bottom-[-150px] left-[-10%] h-[500px] w-[500px] rounded-full blur-[125px]"
        style={{
          animationDelay: '4s',
          background:
            'radial-gradient(circle, rgba(var(--accent2-rgb), 0.18) 0%, transparent 72%)',
        }}
      />

      {/* Directional contrast scrim protecting foreground readability across all video frames */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            lang === 'ar'
              ? 'linear-gradient(270deg, color-mix(in srgb, var(--bg-canvas) 90%, transparent) 0%, color-mix(in srgb, var(--bg-canvas) 70%, transparent) 52%, color-mix(in srgb, var(--bg-canvas) 14%, transparent) 100%)'
              : 'linear-gradient(90deg, color-mix(in srgb, var(--bg-canvas) 90%, transparent) 0%, color-mix(in srgb, var(--bg-canvas) 70%, transparent) 52%, color-mix(in srgb, var(--bg-canvas) 14%, transparent) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36"
        style={{
          background: 'linear-gradient(to top, var(--bg-canvas), transparent)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Identity column with crisp clip-path mask & animated gradient */}
          <motion.div
            style={{ y: contentY, opacity: contentOpacity }}
            className="lg:col-span-7"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-3.5"
            >
              <motion.div
                whileHover={{ rotate: 90, scale: 1.08 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              >
                <GeoLogo size={46} />
              </motion.div>
              <div className="min-w-0">
                <p className="text-sm font-medium tracking-[0.02em] text-[var(--accent-secondary)]">
                  {displayRole}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">{displaySlogan}</p>
              </div>
            </motion.div>

            {/* Masked upward cinema reveal for the display title */}
            <div className="mt-6 overflow-hidden pb-2">
              <motion.h1
                initial={{ y: '108%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`headline-gradient text-balance text-[clamp(2.7rem,5.4vw,4.75rem)] font-bold tracking-[-0.03em] ${
                  lang === 'ar' ? 'leading-[1.22]' : 'leading-[1.08]'
                }`}
              >
                {displayName}
              </motion.h1>
            </div>

            {/* Smooth animated rotating specialty line */}
            <div className="mt-3 h-7 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={`${lang}-${focusIdx}`}
                  initial={{ y: 18, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -18, opacity: 0 }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="font-mono text-xs font-medium tracking-[0.03em] text-[var(--accent-secondary)] sm:text-sm"
                >
                  {focusItems[focusIdx]}
                </motion.p>
              </AnimatePresence>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[var(--ink-muted)] sm:text-base"
            >
              {disciplines.map((d, index) => (
                <span key={d} className="inline-flex items-center gap-3">
                  {index > 0 && (
                    <span aria-hidden="true" className="opacity-35">
                      |
                    </span>
                  )}
                  <span>{d}</span>
                </span>
              ))}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg"
            >
              {displayIntro}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                onClick={onExploreMaps}
                className="cta-shimmer group inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-[var(--accent-contrast)] shadow-[0_14px_36px_rgba(var(--accent-rgb),0.32)]"
              >
                <span>{t.hero.exploreBtn}</span>
                <ArrowRight
                  className={`h-4 w-4 transition-transform duration-200 ${
                    lang === 'ar'
                      ? 'rotate-180 group-hover:-translate-x-1'
                      : 'group-hover:translate-x-1'
                  }`}
                />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                onClick={onWatchReel}
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)]/70 px-5 py-3 text-sm font-medium text-[var(--ink-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent-secondary)]"
              >
                <Play className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                <span>{lang === 'ar' ? 'شاهد العرض الحركي' : 'Watch Motion Reel'}</span>
              </motion.button>

              <button
                type="button"
                onClick={onViewProjects}
                className="group inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-3 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                <span>{t.hero.projectsBtn}</span>
                <ArrowDownRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>

              {profile.whatsappUrl && (
                <a
                  href={profile.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-3 text-sm font-medium text-[var(--accent-secondary)] transition-opacity hover:opacity-80"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.hero.whatsappBtn}</span>
                </a>
              )}
            </motion.div>
          </motion.div>

          {/* Ultra-crisp 3D orbital portrait showcase with dual satellite nodes & halo */}
          {profile.portraitImage && (
            <motion.div
              style={{ y: portraitY }}
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.95, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              onPointerMove={handleTiltMove}
              onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
              className="mx-auto flex w-full max-w-[360px] items-center justify-center lg:col-span-5 lg:max-w-[430px]"
            >
              <motion.div
                animate={{
                  rotateX: tilt.rx,
                  rotateY: tilt.ry,
                  y: [0, -11, 0],
                }}
                transition={{
                  rotateX: { type: 'spring', stiffness: 220, damping: 22 },
                  rotateY: { type: 'spring', stiffness: 220, damping: 22 },
                  y: { repeat: Infinity, duration: 5.4, ease: 'easeInOut' },
                }}
                style={{ transformPerspective: 1000 }}
                className="group relative aspect-square w-full will-change-transform"
              >
                {/* Soft halo glow behind the orbital frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-5 rounded-full opacity-60 blur-2xl transition-opacity duration-500 group-hover:opacity-95"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(var(--accent2-rgb), 0.38) 0%, rgba(var(--accent-rgb), 0.28) 55%, transparent 78%)',
                  }}
                />

                {/* Outer precision surveyor degree ring */}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 380 380"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, ease: 'linear', duration: 84 }}
                >
                  <circle
                    cx="190"
                    cy="190"
                    r="184"
                    fill="none"
                    stroke="var(--accent-secondary)"
                    strokeOpacity="0.26"
                    strokeWidth="0.9"
                    strokeDasharray="3 9"
                  />
                  {Array.from({ length: 60 }).map((_, i) => {
                    const deg = i * 6;
                    const rad = (deg * Math.PI) / 180;
                    const major = deg % 30 === 0;
                    const inner = major ? 164 : 172;
                    return (
                      <line
                        key={deg}
                        x1={190 + Math.cos(rad) * inner}
                        y1={190 + Math.sin(rad) * inner}
                        x2={190 + Math.cos(rad) * 179}
                        y2={190 + Math.sin(rad) * 179}
                        stroke={major ? 'var(--accent-secondary)' : 'var(--ink-muted)'}
                        strokeOpacity={major ? 0.94 : 0.26}
                        strokeWidth={major ? 1.7 : 0.8}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </motion.svg>

                {/* Counter-rotating glowing vector orbital arcs + twin satellite beads */}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 380 380"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  animate={{ rotate: -360 }}
                  transition={{ repeat: Infinity, ease: 'linear', duration: 42 }}
                >
                  <path
                    d="M 190 26 A 164 164 0 0 1 344 134"
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeOpacity="0.92"
                  />
                  <path
                    d="M 190 354 A 164 164 0 0 1 36 246"
                    fill="none"
                    stroke="var(--accent-secondary)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeOpacity="0.88"
                  />
                  <circle cx="190" cy="26" r="4.4" fill="var(--accent-secondary)" />
                  <circle cx="190" cy="26" r="9.5" fill="none" stroke="var(--accent-secondary)" strokeOpacity="0.48" strokeWidth="1" />
                  <circle cx="190" cy="354" r="3.4" fill="var(--accent-primary)" />
                  <circle cx="190" cy="354" r="8" fill="none" stroke="var(--accent-primary)" strokeOpacity="0.4" strokeWidth="1" />
                </motion.svg>

                {/* Crisp high-contrast monochrome portrait aperture */}
                <div className="absolute inset-9 overflow-hidden rounded-full border border-[var(--accent-secondary)]/65 bg-[#020408] shadow-[0_32px_96px_rgba(0,0,0,0.7)] sm:inset-11">
                  <img
                    src={profile.portraitImage}
                    alt={`${displayName} — ${displayRole}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[76%_24%] contrast-[1.07] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                  />

                  {/* Subtle glass sheen crossing the portrait on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/16 to-transparent transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-full"
                  />

                  {/* Soft feathered edge lighting */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_42px_rgba(0,0,0,0.52)]"
                  />
                </div>

                {/* Cardinal surveyor letter markers */}
                <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 font-mono text-[10px] font-semibold text-[var(--accent-secondary)]">
                  N
                </span>
                <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 font-mono text-[10px] text-[var(--ink-muted)]">
                  S
                </span>
              </motion.div>
            </motion.div>
          )}
        </div>

        {/* Sleek interactive background video switcher strip */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/55 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setBgPlaying((p) => !p)}
              aria-label={bgPlaying ? 'Pause background film' : 'Play background film'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--accent-secondary)] transition-colors hover:bg-[var(--border-subtle)]"
            >
              {bgPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>

            <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-[var(--border-strong)]" />

            {hasCustomBg && (
              <button
                type="button"
                onClick={() => selectFilm('custom')}
                className={`relative inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[11px] font-medium transition-colors ${
                  activeBgMode === 'custom'
                    ? 'text-[var(--accent-contrast)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {activeBgMode === 'custom' && (
                  <motion.span
                    layoutId="hero-bg-film-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-[var(--accent-primary)]"
                  />
                )}
                <Film className="relative z-10 h-3 w-3" />
                <span className="relative z-10">{lang === 'ar' ? 'فيديو خاص' : 'Custom'}</span>
              </button>
            )}

            {BG_FILMS.map((film) => {
              const active = activeBgMode === film.id;
              return (
                <button
                  key={film.id}
                  type="button"
                  onClick={() => selectFilm(film.id)}
                  className={`relative inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-md px-2.5 text-[11px] font-medium transition-colors ${
                    active
                      ? 'text-[var(--accent-contrast)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-bg-film-active"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[var(--accent-primary)]"
                    />
                  )}
                  <span className="relative z-10">
                    {lang === 'ar' ? film.labelAr : film.labelEn}
                  </span>
                </button>
              );
            })}
          </div>

          {activeBgMode !== 'custom' && (
            <div className="hidden items-center gap-2.5 sm:flex">
              <div className="h-[2px] w-24 overflow-hidden rounded-full bg-[var(--border-strong)]">
                <div
                  className="h-full bg-[var(--accent-secondary)] transition-[width] duration-100 ease-linear"
                  style={{ width: `${bgPlaying ? filmProgress : 0}%` }}
                />
              </div>
              <span className="font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
                {String(BG_FILMS.findIndex((f) => f.id === activeBgMode) + 1).padStart(2, '0')} /{' '}
                {String(BG_FILMS.length).padStart(2, '0')}
              </span>
            </div>
          )}
        </motion.div>

        {/* Animated manifesto rule + subtle scroll cue */}
        <div className="mt-6">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.95, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className={`h-px w-full bg-gradient-to-r from-[var(--accent-secondary)]/55 via-[var(--border-subtle)] to-transparent ${
              lang === 'ar' ? 'origin-right' : 'origin-left'
            }`}
          />
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.56, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-end sm:justify-between"
          >
            <p className="font-serif text-lg italic leading-snug text-[var(--ink-primary)] sm:text-xl">
              “{displayManifesto}”
            </p>
            <p className="shrink-0 whitespace-nowrap font-mono text-xs tabular-nums text-[var(--ink-muted)]">
              {displayMotto}
            </p>
          </motion.div>

          <motion.button
            type="button"
            onClick={onWatchReel}
            aria-label="Scroll down"
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            className="mx-auto mt-8 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/55 text-[var(--ink-muted)] backdrop-blur-sm transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
          >
            <ChevronDown className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </section>
  );
}
