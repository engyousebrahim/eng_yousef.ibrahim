import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowRight, MessageCircle, Play } from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { useStudio } from '../context/StudioContext';
import { TopographicHeroCanvas } from './TopographicHeroCanvas';
import { GeoLogo } from './GeoLogo';

interface HeroProps {
  onExploreMaps: () => void;
  onViewProjects: () => void;
  onWatchReel: () => void;
}

export function Hero({ onExploreMaps, onViewProjects, onWatchReel }: HeroProps) {
  const { t, lang } = useStudio();
  const { profile } = usePortfolioData();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const displayName = lang === 'ar' ? profile.fullNameAr || t.name : profile.fullName || t.name;
  const displayRole = lang === 'ar' ? profile.titleAr || t.role : profile.title || t.role;
  const displaySlogan = lang === 'ar' ? profile.sloganAr || t.slogan : profile.sloganEn || t.slogan;
  const displayIntro = lang === 'ar' ? profile.heroIntroAr || t.heroIntro : profile.heroIntro || t.heroIntro;
  const displayManifesto = lang === 'ar' ? profile.manifestoAr || t.manifesto : profile.manifesto || t.manifesto;
  const displayMotto = lang === 'ar' ? profile.mottoAr || t.motto : profile.mottoEn || t.motto;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -32]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.88], [1, 0.25]);
  const canvasScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);

  const handleTiltMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 12, ry: nx * 12 });
  };

  const disciplines =
    lang === 'ar'
      ? ['الخرائط الرقمية', 'التحليل المكاني', 'الاستشعار عن بُعد', 'GeoAI']
      : profile.disciplines;

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[var(--bg-canvas)] pt-24 pb-16 lg:pt-28 lg:pb-20"
    >
      {/* Living Earth observation orbital canvas */}
      <motion.div
        aria-hidden="true"
        style={{ scale: canvasScale }}
        className="pointer-events-none absolute inset-0"
      >
        <TopographicHeroCanvas />
      </motion.div>

      {/* Directional contrast scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            lang === 'ar'
              ? 'linear-gradient(270deg, var(--bg-canvas) 0%, color-mix(in srgb, var(--bg-canvas) 82%, transparent) 52%, color-mix(in srgb, var(--bg-canvas) 18%, transparent) 100%)'
              : 'linear-gradient(90deg, var(--bg-canvas) 0%, color-mix(in srgb, var(--bg-canvas) 82%, transparent) 52%, color-mix(in srgb, var(--bg-canvas) 18%, transparent) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
        style={{
          background: 'linear-gradient(to top, var(--bg-canvas), transparent)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Identity column with crisp clip-path mask reveals */}
          <motion.div
            style={{ y: contentY, opacity: contentOpacity }}
            className="lg:col-span-7"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-3.5"
            >
              <GeoLogo size={42} />
              <div className="min-w-0">
                <p className="text-sm font-medium tracking-[0.02em] text-[var(--accent-secondary)]">
                  {displayRole}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">{displaySlogan}</p>
              </div>
            </motion.div>

            {/* Masked upward cinema reveal for the display title */}
            <div className="mt-6 overflow-hidden">
              <motion.h1
                initial={{ y: '105%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="text-balance text-[clamp(2.65rem,5.2vw,4.6rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]"
              >
                {displayName}
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[var(--ink-muted)] sm:text-base"
            >
              {disciplines.map((d, index) => (
                <span key={d} className="inline-flex items-center gap-3">
                  {index > 0 && (
                    <span aria-hidden="true" className="opacity-40">
                      |
                    </span>
                  )}
                  <span>{d}</span>
                </span>
              ))}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg"
            >
              {displayIntro}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={onExploreMaps}
                className="group inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-92"
              >
                <span>{t.hero.exploreBtn}</span>
                <ArrowRight
                  className={`h-4 w-4 transition-transform duration-150 ${
                    lang === 'ar'
                      ? 'rotate-180 group-hover:-translate-x-0.5'
                      : 'group-hover:translate-x-0.5'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={onWatchReel}
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)]/55 px-5 py-3 text-sm font-medium text-[var(--ink-primary)] backdrop-blur-sm transition-colors hover:border-[var(--accent-secondary)]"
              >
                <Play className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                <span>{lang === 'ar' ? 'شاهد العرض الحركي' : 'Watch Motion Reel'}</span>
              </button>

              <button
                type="button"
                onClick={onViewProjects}
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-3 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                <span>{t.hero.projectsBtn}</span>
                <ArrowDownRight className="h-4 w-4 text-[var(--ink-muted)]" />
              </button>

              {profile.whatsappUrl && (
                <a
                  href={profile.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-3 text-sm font-medium text-[var(--accent-secondary)] transition-opacity hover:opacity-80"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.hero.whatsappBtn}</span>
                </a>
              )}
            </motion.div>
          </motion.div>

          {/* Editorial 3D orbital portrait showcase */}
          {profile.portraitImage && (
            <motion.div
              style={{ y: portraitY }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onPointerMove={handleTiltMove}
              onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
              className="mx-auto flex w-full max-w-[360px] items-center justify-center lg:col-span-5 lg:max-w-[420px]"
            >
              <motion.div
                animate={{
                  rotateX: tilt.rx,
                  rotateY: tilt.ry,
                  y: [0, -8, 0],
                }}
                transition={{
                  rotateX: { type: 'spring', stiffness: 250, damping: 24 },
                  rotateY: { type: 'spring', stiffness: 250, damping: 24 },
                  y: { repeat: Infinity, duration: 5.8, ease: 'easeInOut' },
                }}
                style={{ transformPerspective: 950 }}
                className="relative aspect-square w-full"
              >
                {/* Cardinal surveyor ticks & degree azimuth ring */}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 380 380"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, ease: 'linear', duration: 96 }}
                >
                  <circle
                    cx="190"
                    cy="190"
                    r="182"
                    fill="none"
                    stroke="var(--accent-secondary)"
                    strokeOpacity="0.24"
                    strokeWidth="1"
                    strokeDasharray="4 10"
                  />
                  {Array.from({ length: 48 }).map((_, i) => {
                    const deg = i * 7.5;
                    const rad = (deg * Math.PI) / 180;
                    const major = deg % 45 === 0;
                    const inner = major ? 164 : 171;
                    return (
                      <line
                        key={deg}
                        x1={190 + Math.cos(rad) * inner}
                        y1={190 + Math.sin(rad) * inner}
                        x2={190 + Math.cos(rad) * 178}
                        y2={190 + Math.sin(rad) * 178}
                        stroke={major ? 'var(--accent-secondary)' : 'var(--ink-muted)'}
                        strokeOpacity={major ? 0.9 : 0.28}
                        strokeWidth={major ? 1.8 : 0.9}
                      />
                    );
                  })}
                </motion.svg>

                {/* Counter-rotating glowing orbital arcs */}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 380 380"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  animate={{ rotate: -360 }}
                  transition={{ repeat: Infinity, ease: 'linear', duration: 54 }}
                >
                  <path
                    d="M 190 28 A 162 162 0 0 1 342 136"
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeOpacity="0.88"
                  />
                  <path
                    d="M 190 352 A 162 162 0 0 1 38 244"
                    fill="none"
                    stroke="var(--accent-secondary)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeOpacity="0.78"
                  />
                </motion.svg>

                {/* Portrait focal aperture with soft rim lighting */}
                <div className="absolute inset-9 overflow-hidden rounded-full border border-[var(--accent-secondary)]/55 bg-[#020408] shadow-[0_28px_90px_rgba(0,0,0,0.65)] sm:inset-11">
                  <img
                    src={profile.portraitImage}
                    alt={`${displayName} — ${displayRole}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[76%_24%] contrast-[1.06]"
                  />
                  {/* Subtle feathered inner dark vignette so the face blends with museum polish */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_40px_rgba(0,0,0,0.55)]"
                  />
                </div>

                {/* Tiny cardinal letter markers */}
                <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 font-mono text-[10px] font-medium text-[var(--accent-secondary)]">
                  N
                </span>
                <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 font-mono text-[10px] text-[var(--ink-muted)]">
                  S
                </span>
              </motion.div>
            </motion.div>
          )}
        </div>

        {/* Animated manifesto rule */}
        <div className="mt-16 lg:mt-20">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="h-px w-full origin-left bg-[var(--border-subtle)]"
          />
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-end sm:justify-between"
          >
            <p className="font-serif text-lg italic leading-snug text-[var(--ink-primary)] sm:text-xl">
              “{displayManifesto}”
            </p>
            <p className="shrink-0 whitespace-nowrap font-mono text-xs tabular-nums text-[var(--ink-muted)]">
              {displayMotto}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
