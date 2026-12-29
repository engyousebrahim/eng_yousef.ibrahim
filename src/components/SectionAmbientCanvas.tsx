import { useEffect, useRef } from 'react';
import { useStudio } from '../context/StudioContext';

interface SectionAmbientCanvasProps {
  variant: 'contours' | 'horizon';
  className?: string;
}

/**
 * Lightweight, scroll-paused 3x Retina ambient motion video layer
 * placed subtly behind key editorial sections so the entire site feels alive.
 */
export function SectionAmbientCanvas({ variant, className = '' }: SectionAmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useStudio();
  const visibleRef = useRef(false);
  const paletteRef = useRef({
    accent: '40, 120, 255',
    accent2: '32, 216, 232',
    ink: '244, 247, 251',
    isLight: false,
  });

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    paletteRef.current = {
      accent: styles.getPropertyValue('--accent-rgb').trim() || '40, 120, 255',
      accent2: styles.getPropertyValue('--accent2-rgb').trim() || '32, 216, 232',
      ink: styles.getPropertyValue('--ink-rgb').trim() || '244, 247, 251',
      isLight: theme === 'light',
    };
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    let width = 0;
    let height = 0;
    let rafId = 0;
    let time = 0;
    let last = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
    };

    const drawContours = (t: number, pal: typeof paletteRef.current) => {
      for (let i = 0; i < 11; i++) {
        const y0 = (height / 12) * (i + 1);
        const major = i % 3 === 0;
        ctx.strokeStyle = major
          ? `rgba(${pal.accent2}, ${pal.isLight ? 0.08 : 0.075})`
          : `rgba(${pal.ink}, ${pal.isLight ? 0.05 : 0.04})`;
        ctx.lineWidth = major ? 1.2 : 0.75;
        ctx.beginPath();
        for (let x = -20; x <= width + 20; x += 28) {
          const y =
            y0 +
            Math.sin(x * 0.0038 + i * 0.8 + t * 0.36) * 28 +
            Math.cos(x * 0.002 - i * 0.55 - t * 0.22) * 18;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const drawHorizon = (t: number, pal: typeof paletteRef.current) => {
      const horizonY = height * 0.34;
      const glow = ctx.createRadialGradient(
        width * 0.5,
        horizonY,
        10,
        width * 0.5,
        horizonY,
        width * 0.58
      );
      glow.addColorStop(0, `rgba(${pal.accent2}, ${pal.isLight ? 0.14 : 0.2})`);
      glow.addColorStop(0.5, `rgba(${pal.accent}, ${pal.isLight ? 0.07 : 0.11})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Perspective horizontal receding motion lines
      const rows = 14;
      const scroll = (t * 0.42) % 1;
      for (let r = 1; r <= rows; r++) {
        const z = (r - scroll) / rows;
        const depth = Math.pow(z, 1.85);
        const y = horizonY + depth * (height - horizonY + 12);
        ctx.strokeStyle = `rgba(${pal.accent2}, ${depth * (pal.isLight ? 0.16 : 0.24)})`;
        ctx.lineWidth = 0.7 + depth * 0.7;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Perspective vertical converging lines
      const cols = 16;
      for (let c = -cols / 2; c <= cols / 2; c++) {
        const bx = width * 0.5 + (c / (cols / 2)) * width * 0.72;
        const tx = width * 0.5 + (c / (cols / 2)) * width * 0.08;
        ctx.strokeStyle = `rgba(${pal.accent}, ${pal.isLight ? 0.1 : 0.14})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(tx, horizonY);
        ctx.lineTo(bx, height);
        ctx.stroke();
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visibleRef.current) {
        if (!prefersReduced) time += dt;
        const pal = paletteRef.current;
        ctx.clearRect(0, 0, width, height);
        if (variant === 'horizon') drawHorizon(time, pal);
        else drawContours(time, pal);
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(render);

    return () => {
      io.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
