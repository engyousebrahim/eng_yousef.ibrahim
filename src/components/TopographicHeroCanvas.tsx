import { useEffect, useRef } from 'react';
import { useStudio } from '../context/StudioContext';

interface GlobePoint {
  lat: number;
  lon: number;
  accent?: boolean;
  size: number;
  twinkleOffset: number;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function TopographicHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useStudio();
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

    const rng = mulberry32(20261229);

    // Background orbital star/dust field
    const ambientStars = Array.from({ length: 85 }, () => ({
      x: rng(),
      y: rng(),
      r: rng() * 1.3 + 0.3,
      speed: rng() * 0.4 + 0.15,
      phase: rng() * Math.PI * 2,
    }));

    // Globe constellation nodes
    const nodes: GlobePoint[] = Array.from({ length: 210 }, () => {
      const u = rng();
      const v = rng();
      return {
        lat: Math.asin(2 * u - 1),
        lon: 2 * Math.PI * v,
        accent: rng() > 0.8,
        size: rng() > 0.84 ? 2.1 : 1.05,
        twinkleOffset: rng() * Math.PI * 2,
      };
    });

    // Great-circle geodesic arcs connecting accent hubs
    const arcs: Array<[number, number]> = [];
    for (let i = 0; i < nodes.length; i++) {
      if (!nodes[i].accent) continue;
      for (let j = i + 1; j < nodes.length; j++) {
        if (!nodes[j].accent) continue;
        const dist = Math.hypot(nodes[i].lat - nodes[j].lat, nodes[i].lon - nodes[j].lon);
        if (dist > 0.32 && dist < 0.92 && arcs.length < 24) {
          arcs.push([i, j]);
        }
      }
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let rotY = 0.5;
    let tiltX = 0.3;
    let targetTiltX = 0.3;
    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let currentOffsetX = 0;
    let currentOffsetY = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
    };

    const project = (
      lat: number,
      lon: number,
      cx: number,
      cy: number,
      radius: number,
      ry: number,
      tx: number
    ) => {
      const cosLat = Math.cos(lat);
      const x0 = cosLat * Math.sin(lon + ry);
      const y0 = Math.sin(lat);
      const z0 = cosLat * Math.cos(lon + ry);
      const y1 = y0 * Math.cos(tx) - z0 * Math.sin(tx);
      const z1 = y0 * Math.sin(tx) + z0 * Math.cos(tx);
      return { x: cx + x0 * radius, y: cy - y1 * radius, z: z1 };
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!prefersReduced) {
        rotY += dt * 0.11;
        tiltX += (targetTiltX - tiltX) * Math.min(1, dt * 3.2);
        currentOffsetX += (targetOffsetX - currentOffsetX) * Math.min(1, dt * 3.2);
        currentOffsetY += (targetOffsetY - currentOffsetY) * Math.min(1, dt * 3.2);
      }

      const pal = paletteRef.current;
      const t = prefersReduced ? 0 : now / 1000;
      ctx.clearRect(0, 0, width, height);

      // Subtle ambient atmospheric glow wash across upper-right corner
      const ambient = ctx.createRadialGradient(
        width * 0.78,
        height * 0.35,
        width * 0.04,
        width * 0.78,
        height * 0.35,
        width * 0.65
      );
      ambient.addColorStop(0, `rgba(${pal.accent}, ${pal.isLight ? 0.09 : 0.14})`);
      ambient.addColorStop(0.5, `rgba(${pal.accent2}, ${pal.isLight ? 0.03 : 0.045})`);
      ambient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, width, height);

      // Subtle drifting spatial stars
      ambientStars.forEach((s) => {
        const px = ((s.x * width + t * s.speed * 6 + currentOffsetX * 8) % (width + 40)) - 20;
        const py = s.y * height + currentOffsetY * 6;
        const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
        ctx.fillStyle = `rgba(${pal.ink}, ${pal.isLight ? tw * 0.14 : tw * 0.26})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Flowing full-bleed topographic contour waves
      for (let i = 0; i < 13; i++) {
        const baseY = (height / 14) * (i + 1);
        const major = i % 4 === 0;
        const alpha = (pal.isLight ? 0.075 : 0.035) + (major ? 0.035 : 0);
        ctx.strokeStyle = major
          ? `rgba(${pal.accent2}, ${alpha})`
          : `rgba(${pal.ink}, ${alpha})`;
        ctx.lineWidth = major ? 1.15 : 0.8;
        ctx.beginPath();
        for (let x = -24; x <= width + 24; x += 26) {
          const y =
            baseY +
            Math.sin(x * 0.0042 + i * 0.72 + t * 0.18) * 30 +
            Math.cos(x * 0.002 - i * 0.48 + t * 0.11) * 20 +
            currentOffsetY * (0.2 + i * 0.025);
          if (x === -24) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Background volumetric rotating Earth wireframe behind the hero portrait
      const isDesktop = width >= 1024;
      const cx = (isDesktop ? width * 0.74 : width * 0.5) + currentOffsetX * 18;
      const cy = (isDesktop ? height * 0.5 : height * 0.46) + currentOffsetY * 14;
      const radius = Math.min(width, height) * (isDesktop ? 0.45 : 0.44);

      const sphereGlow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.25);
      sphereGlow.addColorStop(0, `rgba(${pal.accent}, ${pal.isLight ? 0.06 : 0.12})`);
      sphereGlow.addColorStop(0.65, `rgba(${pal.accent2}, ${pal.isLight ? 0.02 : 0.04})`);
      sphereGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sphereGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
      ctx.fill();

      // Parallels
      for (let latDeg = -75; latDeg <= 75; latDeg += 15) {
        const lat = (latDeg * Math.PI) / 180;
        const eq = latDeg === 0;
        ctx.beginPath();
        let started = false;
        for (let lonDeg = 0; lonDeg <= 360; lonDeg += 4) {
          const p = project(lat, (lonDeg * Math.PI) / 180, cx, cy, radius, rotY, tiltX);
          if (p.z >= 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else ctx.lineTo(p.x, p.y);
          } else started = false;
        }
        ctx.strokeStyle = eq
          ? `rgba(${pal.accent2}, ${pal.isLight ? 0.42 : 0.34})`
          : `rgba(${pal.ink}, ${pal.isLight ? 0.1 : 0.095})`;
        ctx.lineWidth = eq ? 1.25 : 0.75;
        ctx.stroke();
      }

      // Meridians
      for (let lonDeg = 0; lonDeg < 180; lonDeg += 15) {
        const lon = (lonDeg * Math.PI) / 180;
        for (const h of [0, Math.PI]) {
          ctx.beginPath();
          let started = false;
          for (let latDeg = -90; latDeg <= 90; latDeg += 4) {
            const p = project((latDeg * Math.PI) / 180, lon + h, cx, cy, radius, rotY, tiltX);
            if (p.z >= 0) {
              if (!started) {
                ctx.moveTo(p.x, p.y);
                started = true;
              } else ctx.lineTo(p.x, p.y);
            } else started = false;
          }
          ctx.strokeStyle =
            lonDeg === 0
              ? `rgba(${pal.accent}, 0.32)`
              : `rgba(${pal.ink}, ${pal.isLight ? 0.08 : 0.085})`;
          ctx.lineWidth = lonDeg === 0 ? 1.05 : 0.7;
          ctx.stroke();
        }
      }

      // Geodesic arcs with animated traveling signal pulses
      arcs.forEach(([i, j], arcIdx) => {
        const a = nodes[i];
        const b = nodes[j];
        ctx.beginPath();
        let started = false;
        for (let s = 0; s <= 18; s++) {
          const frac = s / 18;
          const p = project(
            a.lat + (b.lat - a.lat) * frac,
            a.lon + (b.lon - a.lon) * frac,
            cx,
            cy,
            radius * (1 + Math.sin(Math.PI * frac) * 0.07),
            rotY,
            tiltX
          );
          if (p.z > 0.06) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else ctx.lineTo(p.x, p.y);
          } else started = false;
        }
        ctx.strokeStyle = `rgba(${pal.accent}, 0.34)`;
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Moving pulse dot on every 2nd arc
        if (arcIdx % 2 === 0 && !prefersReduced) {
          const pFrac = (t * 0.32 + arcIdx * 0.21) % 1;
          const pulse = project(
            a.lat + (b.lat - a.lat) * pFrac,
            a.lon + (b.lon - a.lon) * pFrac,
            cx,
            cy,
            radius * (1 + Math.sin(Math.PI * pFrac) * 0.07),
            rotY,
            tiltX
          );
          if (pulse.z > 0.1) {
            ctx.beginPath();
            ctx.arc(pulse.x, pulse.y, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${pal.accent2}, 0.92)`;
            ctx.fill();
          }
        }
      });

      // Globe constellation points
      for (const node of nodes) {
        const p = project(node.lat, node.lon, cx, cy, radius, rotY, tiltX);
        if (p.z < -0.05) continue;
        const vis = Math.max(0, Math.min(1, (p.z + 0.05) / 1.05));
        const twinkle = node.accent
          ? 0.72 + 0.28 * Math.sin(t * 2.2 + node.twinkleOffset)
          : 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, node.size * (0.7 + vis * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = node.accent
          ? `rgba(${pal.accent2}, ${(0.28 + vis * 0.6) * twinkle})`
          : `rgba(${pal.ink}, ${0.06 + vis * 0.2})`;
        ctx.fill();
      }

      // Sweeping orbital satellite track passing across hero globe
      const satOrbitR = radius * 1.15;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.28);
      ctx.strokeStyle = `rgba(${pal.accent2}, 0.26)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.ellipse(0, 0, satOrbitR, satOrbitR * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      const satAng = t * 0.42;
      const sx = Math.cos(satAng) * satOrbitR;
      const sy = Math.sin(satAng) * satOrbitR * 0.34;
      const front = Math.sin(satAng) >= -0.1;
      if (front) {
        ctx.setLineDash([]);
        ctx.fillStyle = `rgba(${pal.accent2}, 0.95)`;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(${pal.accent2}, 0.45)`;
        ctx.beginPath();
        ctx.arc(sx, sy, 10 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced || width === 0 || height === 0) return;
      const nx = (e.clientX / width - 0.5) * 2;
      const ny = (e.clientY / height - 0.5) * 2;
      targetTiltX = 0.3 + ny * 0.1;
      targetOffsetX = nx;
      targetOffsetY = ny;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
