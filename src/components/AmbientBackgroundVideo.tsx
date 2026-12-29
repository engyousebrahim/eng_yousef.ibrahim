import { useEffect, useRef } from 'react';
import { useStudio } from '../context/StudioContext';

export type BgFilmMode = 'orbital' | 'flyover' | 'spectral' | 'constellation' | 'custom';

export interface BgFilmMeta {
  id: Exclude<BgFilmMode, 'custom'>;
  labelEn: string;
  labelAr: string;
}

export const BG_FILMS: BgFilmMeta[] = [
  { id: 'orbital', labelEn: 'Orbital Earth', labelAr: 'المدار الكوكبي' },
  { id: 'flyover', labelEn: '3D Terrain Flight', labelAr: 'طيران تضاريس 3D' },
  { id: 'spectral', labelEn: 'Spectral Sweep', labelAr: 'المسح الطيفي' },
  { id: 'constellation', labelEn: 'GeoAI Network', labelAr: 'شبكة GeoAI' },
];

interface AmbientBackgroundVideoProps {
  mode: BgFilmMode;
  playing: boolean;
  customVideoUrl?: string;
  onModeCycleEnd?: () => void;
}

interface GlobePoint {
  lat: number;
  lon: number;
  accent: boolean;
  size: number;
  phase: number;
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

export function AmbientBackgroundVideo({
  mode,
  playing,
  customVideoUrl,
}: AmbientBackgroundVideoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useStudio();

  const modeRef = useRef<BgFilmMode>(mode);
  const prevModeRef = useRef<BgFilmMode>(mode);
  const fadeRef = useRef(1);
  const playingRef = useRef(playing);
  const visibleRef = useRef(true);

  const paletteRef = useRef({
    accent: '40, 120, 255',
    accent2: '32, 216, 232',
    ink: '244, 247, 251',
    bg: '#080f1c',
    isLight: false,
  });

  useEffect(() => {
    if (modeRef.current !== mode) {
      prevModeRef.current = modeRef.current;
      modeRef.current = mode;
      fadeRef.current = 0;
    }
  }, [mode]);

  useEffect(() => {
    playingRef.current = playing;
    const v = videoRef.current;
    if (!v) return;
    if (playing) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [playing, customVideoUrl, mode]);

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    paletteRef.current = {
      accent: styles.getPropertyValue('--accent-rgb').trim() || '40, 120, 255',
      accent2: styles.getPropertyValue('--accent2-rgb').trim() || '32, 216, 232',
      ink: styles.getPropertyValue('--ink-rgb').trim() || '244, 247, 251',
      bg: styles.getPropertyValue('--bg-canvas').trim() || '#080f1c',
      isLight: theme === 'light',
    };
  }, [theme]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rng = mulberry32(20261229);

    const stars = Array.from({ length: 110 }, () => ({
      x: rng(),
      y: rng(),
      r: rng() * 1.45 + 0.3,
      speed: rng() * 0.45 + 0.14,
      phase: rng() * Math.PI * 2,
    }));

    const nodes: GlobePoint[] = Array.from({ length: 220 }, () => {
      const u = rng();
      const v = rng();
      return {
        lat: Math.asin(2 * u - 1),
        lon: 2 * Math.PI * v,
        accent: rng() > 0.78,
        size: rng() > 0.84 ? 2.2 : 1.1,
        phase: rng() * Math.PI * 2,
      };
    });

    const arcs: Array<[number, number]> = [];
    for (let i = 0; i < nodes.length; i++) {
      if (!nodes[i].accent) continue;
      for (let j = i + 1; j < nodes.length; j++) {
        if (!nodes[j].accent) continue;
        const dist = Math.hypot(nodes[i].lat - nodes[j].lat, nodes[i].lon - nodes[j].lon);
        if (dist > 0.32 && dist < 0.94 && arcs.length < 28) {
          arcs.push([i, j]);
        }
      }
    }

    const constellation = Array.from({ length: 42 }, () => ({
      x: rng(),
      y: rng(),
      vx: (rng() - 0.5) * 0.018,
      vy: (rng() - 0.5) * 0.014,
      major: rng() > 0.76,
      phase: rng() * Math.PI * 2,
    }));

    const meteors = Array.from({ length: 5 }, (_, i) => ({
      offset: i * 3.1,
      y: 0.1 + rng() * 0.55,
      speed: 0.24 + rng() * 0.16,
      len: 120 + rng() * 140,
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let simTime = 0;
    let rotY = 0.45;
    let tiltX = 0.3;
    let targetTiltX = 0.3;
    let targetOffX = 0;
    let targetOffY = 0;
    let offX = 0;
    let offY = 0;
    let last = performance.now();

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

    const drawStars = (t: number, pal: typeof paletteRef.current, density = 1) => {
      stars.forEach((s) => {
        const px = ((s.x * width + t * s.speed * 10 + offX * 12) % (width + 60) + (width + 60)) % (width + 60) - 30;
        const py = s.y * height + offY * 8;
        const tw = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.5 + s.phase));
        ctx.fillStyle = `rgba(${pal.ink}, ${(pal.isLight ? 0.12 : 0.34) * tw * density})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Subtle streaking orbital telemetry trails
      if (!pal.isLight) {
        meteors.forEach((m) => {
          const prog = ((t * m.speed + m.offset) % 6.5) / 1.3;
          if (prog > 1) return;
          const x = width * (1.1 - prog * 1.35);
          const y = height * m.y + prog * height * 0.14;
          const grad = ctx.createLinearGradient(x, y, x + m.len, y - m.len * 0.14);
          grad.addColorStop(0, `rgba(${pal.accent2}, ${0.55 * (1 - prog * 0.4)})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + m.len, y - m.len * 0.14);
          ctx.stroke();
        });
      }
    };

    const drawOrbital = (t: number, pal: typeof paletteRef.current) => {
      // Soft atmospheric horizon light
      const ambient = ctx.createRadialGradient(
        width * 0.76,
        height * 0.36,
        width * 0.04,
        width * 0.76,
        height * 0.36,
        width * 0.7
      );
      ambient.addColorStop(0, `rgba(${pal.accent}, ${pal.isLight ? 0.12 : 0.22})`);
      ambient.addColorStop(0.48, `rgba(${pal.accent2}, ${pal.isLight ? 0.05 : 0.08})`);
      ambient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, width, height);

      drawStars(t, pal);

      // Flowing full-bleed elevation contour waves
      for (let i = 0; i < 14; i++) {
        const baseY = (height / 15) * (i + 1);
        const major = i % 4 === 0;
        const alpha = (pal.isLight ? 0.09 : 0.048) + (major ? 0.04 : 0);
        ctx.strokeStyle = major
          ? `rgba(${pal.accent2}, ${alpha})`
          : `rgba(${pal.ink}, ${alpha})`;
        ctx.lineWidth = major ? 1.25 : 0.8;
        ctx.beginPath();
        for (let x = -24; x <= width + 24; x += 24) {
          const y =
            baseY +
            Math.sin(x * 0.004 + i * 0.7 + t * 0.28) * 32 +
            Math.cos(x * 0.0022 - i * 0.5 + t * 0.16) * 20 +
            offY * (0.25 + i * 0.02);
          if (x === -24) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      const isDesktop = width >= 1024;
      const cx = (isDesktop ? width * 0.74 : width * 0.5) + offX * 22;
      const cy = (isDesktop ? height * 0.5 : height * 0.45) + offY * 16;
      const radius = Math.min(width, height) * (isDesktop ? 0.47 : 0.45);

      const sphereGlow = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius * 1.32);
      sphereGlow.addColorStop(0, `rgba(${pal.accent}, ${pal.isLight ? 0.08 : 0.18})`);
      sphereGlow.addColorStop(0.55, `rgba(${pal.accent2}, ${pal.isLight ? 0.03 : 0.07})`);
      sphereGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sphereGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.32, 0, Math.PI * 2);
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
          ? `rgba(${pal.accent2}, ${pal.isLight ? 0.48 : 0.44})`
          : `rgba(${pal.ink}, ${pal.isLight ? 0.12 : 0.12})`;
        ctx.lineWidth = eq ? 1.4 : 0.8;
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
              ? `rgba(${pal.accent}, 0.4)`
              : `rgba(${pal.ink}, ${pal.isLight ? 0.1 : 0.11})`;
          ctx.lineWidth = lonDeg === 0 ? 1.2 : 0.75;
          ctx.stroke();
        }
      }

      // Geodesic arcs with traveling signal pulses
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
            radius * (1 + Math.sin(Math.PI * frac) * 0.085),
            rotY,
            tiltX
          );
          if (p.z > 0.04) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else ctx.lineTo(p.x, p.y);
          } else started = false;
        }
        ctx.strokeStyle = `rgba(${pal.accent}, 0.42)`;
        ctx.lineWidth = 1;
        ctx.stroke();

        const pFrac = (t * 0.38 + arcIdx * 0.19) % 1;
        const pulse = project(
          a.lat + (b.lat - a.lat) * pFrac,
          a.lon + (b.lon - a.lon) * pFrac,
          cx,
          cy,
          radius * (1 + Math.sin(Math.PI * pFrac) * 0.085),
          rotY,
          tiltX
        );
        if (pulse.z > 0.1) {
          ctx.beginPath();
          ctx.arc(pulse.x, pulse.y, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${pal.accent2}, 0.96)`;
          ctx.fill();
        }
      });

      // Globe hub lights
      for (const node of nodes) {
        const p = project(node.lat, node.lon, cx, cy, radius, rotY, tiltX);
        if (p.z < -0.05) continue;
        const vis = Math.max(0, Math.min(1, (p.z + 0.05) / 1.05));
        const twinkle = node.accent ? 0.7 + 0.3 * Math.sin(t * 2.5 + node.phase) : 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, node.size * (0.72 + vis * 0.44), 0, Math.PI * 2);
        ctx.fillStyle = node.accent
          ? `rgba(${pal.accent2}, ${(0.34 + vis * 0.62) * twinkle})`
          : `rgba(${pal.ink}, ${0.08 + vis * 0.24})`;
        ctx.fill();
      }

      // Dual inclined orbital satellite rings
      const drawOrbit = (angleRot: number, speed: number, rxMul: number, ryMul: number) => {
        const rx = radius * rxMul;
        const ry = rx * ryMul;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angleRot);
        ctx.strokeStyle = `rgba(${pal.accent2}, 0.3)`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 9]);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        const a = t * speed;
        if (Math.sin(a) >= -0.2) {
          const sx = Math.cos(a) * rx;
          const sy = Math.sin(a) * ry;
          ctx.setLineDash([]);
          ctx.fillStyle = `rgba(${pal.accent2}, 1)`;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(${pal.accent2}, 0.5)`;
          ctx.beginPath();
          ctx.arc(sx, sy, 11 + Math.sin(t * 4.5) * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      };

      drawOrbit(-0.28, 0.5, 1.16, 0.34);
      drawOrbit(0.42, -0.36, 1.24, 0.28);
    };

    const drawFlyover = (t: number, pal: typeof paletteRef.current) => {
      const horizonY = height * 0.34 + offY * 14;

      // Sky volumetric aurora wash
      const sky = ctx.createRadialGradient(
        width * 0.62,
        horizonY,
        10,
        width * 0.62,
        horizonY,
        width * 0.68
      );
      sky.addColorStop(0, `rgba(${pal.accent2}, ${pal.isLight ? 0.22 : 0.26})`);
      sky.addColorStop(0.42, `rgba(${pal.accent}, ${pal.isLight ? 0.12 : 0.16})`);
      sky.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      drawStars(t, pal, 0.85);

      // Glowing horizon line
      const hGrad = ctx.createLinearGradient(0, 0, width, 0);
      hGrad.addColorStop(0, 'rgba(0,0,0,0)');
      hGrad.addColorStop(0.5, `rgba(${pal.accent2}, ${pal.isLight ? 0.5 : 0.65})`);
      hGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.strokeStyle = hGrad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Continuous 3D perspective DEM mountain flyover
      const rows = 30;
      const cols = 42;
      const travel = t * 1.15;
      const scroll = travel % 1;

      for (let r = rows; r >= 1; r--) {
        const z = (r - scroll) / rows;
        const depth = Math.pow(z, 1.55);
        const yBase = horizonY + depth * (height - horizonY + 80);
        const spread = 0.24 + depth * 1.38;
        const worldZ = r + Math.floor(travel);

        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const u = c / cols - 0.5;
          const valley = Math.exp(-Math.pow((Math.abs(u) - 0.28) / 0.13, 2));
          const ridge =
            Math.sin(u * 10 + offX * 0.4) * Math.cos(worldZ * 0.34) * 42 +
            valley * 135 * (0.65 + 0.35 * Math.sin(worldZ * 0.24 + u * 3.5)) +
            Math.sin(u * 24 + worldZ * 0.55) * 14;
          const px = width * 0.5 + u * width * spread + offX * depth * 28;
          const py = yBase - ridge * depth;
          if (c === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }

        const waveIdx = ((r - ((t * 7) % rows)) + rows) % rows;
        const isScan = waveIdx < 2.2;
        ctx.strokeStyle = isScan
          ? `rgba(${pal.accent2}, ${Math.min(0.95, depth * 1.35)})`
          : `rgba(${pal.accent}, ${Math.max(0.06, depth * (pal.isLight ? 0.5 : 0.62))})`;
        ctx.lineWidth = isScan ? 2.2 : 0.75 + depth * 0.85;
        ctx.stroke();
      }
    };

    const drawSpectral = (t: number, pal: typeof paletteRef.current) => {
      // Deep radiant diagonal spectral wash
      const glow = ctx.createRadialGradient(
        width * (0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.35))),
        height * 0.45,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      glow.addColorStop(0, `rgba(${pal.accent2}, ${pal.isLight ? 0.14 : 0.2})`);
      glow.addColorStop(0.5, `rgba(${pal.accent}, ${pal.isLight ? 0.08 : 0.12})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const cols = 30;
      const rows = 16;
      const cw = width / cols;
      const ch = height / rows;
      const sweep = ((t * 0.26) % 1.3) - 0.15;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const u = c / cols;
          const v = r / rows;
          const field = (Math.sin(u * 6.4 + t * 0.7) * Math.cos(v * 5.2 - t * 0.5) + 1) * 0.5;
          const beam = Math.exp(-Math.pow((u + v * 0.22 - sweep) / 0.085, 2));
          const alpha = (pal.isLight ? 0.04 : 0.05) + field * 0.09 + beam * (pal.isLight ? 0.22 : 0.34);
          ctx.fillStyle =
            beam > 0.32 && field > 0.35
              ? `rgba(${pal.accent2}, ${alpha})`
              : `rgba(${pal.accent}, ${alpha * 0.85})`;
          ctx.fillRect(c * cw + 2, r * ch + 2, Math.max(1, cw - 4), Math.max(1, ch - 4));
        }
      }

      // Sweeping crisp satellite laser scanner beam
      const lx = sweep * width;
      const beamGrad = ctx.createLinearGradient(lx - 90, 0, lx + 20, 0);
      beamGrad.addColorStop(0, 'rgba(0,0,0,0)');
      beamGrad.addColorStop(0.75, `rgba(${pal.accent2}, 0.22)`);
      beamGrad.addColorStop(1, `rgba(${pal.accent2}, ${pal.isLight ? 0.45 : 0.75})`);
      ctx.save();
      ctx.transform(1, 0, -0.22, 1, 0, 0);
      ctx.fillStyle = beamGrad;
      ctx.fillRect(lx - 90, 0, 110, height);
      ctx.restore();

      // Overlay floating contour wave lines
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 26) {
          const y =
            height * (0.18 + i * 0.14) +
            Math.sin(x * 0.005 + t * 0.4 + i) * 26 +
            Math.cos(x * 0.002 - t * 0.25 + i * 1.4) * 18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${pal.ink}, ${pal.isLight ? 0.1 : 0.12})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    const drawConstellation = (t: number, pal: typeof paletteRef.current) => {
      const ambient = ctx.createRadialGradient(
        width * 0.65,
        height * 0.5,
        30,
        width * 0.55,
        height * 0.5,
        Math.max(width, height) * 0.68
      );
      ambient.addColorStop(0, `rgba(${pal.accent2}, ${pal.isLight ? 0.12 : 0.18})`);
      ambient.addColorStop(0.55, `rgba(${pal.accent}, ${pal.isLight ? 0.06 : 0.1})`);
      ambient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, width, height);

      // Large subtle rotating radar rings
      const rcx = width * 0.72 + offX * 20;
      const rcy = height * 0.5 + offY * 14;
      for (let k = 1; k <= 3; k++) {
        const rr = Math.min(width, height) * (0.2 + k * 0.16);
        ctx.strokeStyle = `rgba(${pal.accent2}, ${pal.isLight ? 0.12 : 0.11})`;
        ctx.lineWidth = 1;
        ctx.setLineDash(k === 2 ? [4, 10] : []);
        ctx.beginPath();
        ctx.arc(rcx, rcy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Moving radar sweep sector
      const sweepAng = t * 0.55;
      ctx.save();
      ctx.translate(rcx, rcy);
      ctx.rotate(sweepAng);
      const rSweep = Math.min(width, height) * 0.68;
      const sector = ctx.createLinearGradient(0, 0, rSweep, 0);
      sector.addColorStop(0, `rgba(${pal.accent2}, 0.25)`);
      sector.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sector;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, rSweep, -0.26, 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const pts = constellation.map((n) => ({
        x: ((n.x + t * n.vx) % 1 + 1) % 1 * width + offX * 14,
        y: ((n.y + t * n.vy) % 1 + 1) % 1 * height + offY * 12,
        major: n.major,
        phase: n.phase,
      }));

      const maxD = Math.min(width, height) * 0.28;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < maxD) {
            const fade = (1 - d / maxD) * (pal.isLight ? 0.34 : 0.44);
            ctx.strokeStyle =
              pts[i].major || pts[j].major
                ? `rgba(${pal.accent2}, ${fade})`
                : `rgba(${pal.accent}, ${fade * 0.8})`;
            ctx.lineWidth = pts[i].major && pts[j].major ? 1.35 : 0.8;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();

            // Traveling glowing packet
            if ((i + j) % 9 === 0 && d < maxD * 0.88) {
              const f = (t * 0.55 + i * 0.17) % 1;
              const px = pts[i].x + (pts[j].x - pts[i].x) * f;
              const py = pts[i].y + (pts[j].y - pts[i].y) * f;
              ctx.beginPath();
              ctx.arc(px, py, 2, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${pal.accent2}, 0.95)`;
              ctx.fill();
            }
          }
        }
      }

      pts.forEach((pt) => {
        const pulse = pt.major ? 0.8 + 0.2 * Math.sin(t * 3 + pt.phase) : 1;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.major ? 4.2 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = pt.major
          ? `rgba(${pal.accent2}, ${0.9 * pulse})`
          : `rgba(${pal.accent}, 0.72)`;
        ctx.fill();
        if (pt.major) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 10 + Math.sin(t * 2.5 + pt.phase) * 3.5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${pal.accent2}, 0.32)`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });
    };

    const drawMode = (m: BgFilmMode, t: number, pal: typeof paletteRef.current) => {
      if (m === 'flyover') drawFlyover(t, pal);
      else if (m === 'spectral') drawSpectral(t, pal);
      else if (m === 'constellation') drawConstellation(t, pal);
      else drawOrbital(t, pal);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (visibleRef.current) {
        if (!prefersReduced && playingRef.current) {
          simTime += dt;
          rotY += dt * 0.14;
          tiltX += (targetTiltX - tiltX) * Math.min(1, dt * 3);
          offX += (targetOffX - offX) * Math.min(1, dt * 3);
          offY += (targetOffY - offY) * Math.min(1, dt * 3);
        }
        if (fadeRef.current < 1) fadeRef.current = Math.min(1, fadeRef.current + dt * 1.9);

        const pal = paletteRef.current;
        ctx.clearRect(0, 0, width, height);

        if (modeRef.current !== 'custom') {
          if (fadeRef.current < 1 && prevModeRef.current !== modeRef.current && prevModeRef.current !== 'custom') {
            ctx.save();
            ctx.globalAlpha = 1 - fadeRef.current;
            drawMode(prevModeRef.current, simTime, pal);
            ctx.restore();
          }
          ctx.save();
          ctx.globalAlpha = fadeRef.current;
          drawMode(modeRef.current, simTime, pal);
          ctx.restore();
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced || width === 0 || height === 0) return;
      const nx = (e.clientX / width - 0.5) * 2;
      const ny = (e.clientY / height - 0.5) * 2;
      targetTiltX = 0.3 + ny * 0.1;
      targetOffX = nx;
      targetOffY = ny;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const showCustomVideo = mode === 'custom' && Boolean(customVideoUrl);

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Real full-bleed background MP4/WebM video when user provides one */}
      {customVideoUrl && (
        <video
          ref={videoRef}
          src={customVideoUrl}
          autoPlay={playing}
          loop
          muted
          playsInline
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            showCustomVideo ? 'opacity-72' : 'opacity-0'
          }`}
        />
      )}

      {/* Razor-sharp 3x Retina procedural geospatial video engine */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
          showCustomVideo ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
}
