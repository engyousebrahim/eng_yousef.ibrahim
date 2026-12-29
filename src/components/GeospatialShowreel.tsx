import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Film,
  Layers,
  Orbit,
  Pause,
  Play,
  Plus,
  Radar,
  Repeat,
  Sparkles,
  Volume2,
  VolumeX,
  Waypoints,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import type { ShowreelVideo } from '../types/portfolio';

type ReelMode = 'satellite' | 'lidar' | 'layers' | 'spectral' | 'watershed' | 'network';

const SCENE_DURATION_MS = 6800;

const REEL_MODES: Array<{
  id: ReelMode;
  labelEn: string;
  labelAr: string;
  captionEn: string;
  captionAr: string;
  icon: typeof Layers;
}> = [
  {
    id: 'satellite',
    labelEn: 'Orbital Pass',
    labelAr: 'مسار القمر',
    captionEn: 'Volumetric planetary horizon with gliding satellite imaging swath and latitude scanning grid.',
    captionAr: 'أفق كوكبي مجسّم مع قمر صناعي يمسح سطح الأرض بشعاع تصوير متواصل.',
    icon: Orbit,
  },
  {
    id: 'lidar',
    labelEn: '3D LiDAR Flyover',
    labelAr: 'طيران LiDAR ثلاثي الأبعاد',
    captionEn: 'Continuous perspective terrain flyover illuminating elevation ridges with an active scanning plane.',
    captionAr: 'تحليق مستمر ثلاثي الأبعاد فوق التضاريس مع كشف القمم وخطوط الارتفاع.',
    icon: Radar,
  },
  {
    id: 'layers',
    labelEn: 'GIS Layer Stack',
    labelAr: 'طبقات GIS',
    captionEn: 'Floating multi-layer stack aligning satellite base, DEM relief, analysis grid, and final vectors.',
    captionAr: 'تطابق سينمائي لطبقات صور الأقمار والارتفاعات والتحليل المكاني والخريطة المتجهة.',
    icon: Layers,
  },
  {
    id: 'spectral',
    labelEn: 'Spectral Matrix',
    labelAr: 'التحليل الطيفي',
    captionEn: 'High-density multispectral band sweep illustrating automated land-cover and change detection.',
    captionAr: 'مسح طيفي عالي الكثافة يوضح آلية التصنيف الآلي ورصد التغيرات الزمنية.',
    icon: Sparkles,
  },
  {
    id: 'watershed',
    labelEn: 'Hydrology Flow',
    labelAr: 'التدفق المائي',
    captionEn: 'Silky particle streams descending branching river valleys toward the primary basin outlet.',
    captionAr: 'تدفق انسيابي لجسيمات المياه عبر الأودية المتفرعة نحو المصب الرئيسي.',
    icon: Droplets,
  },
  {
    id: 'network',
    labelEn: 'GeoAI Constellation',
    labelAr: 'شبكة GeoAI',
    captionEn: 'Dynamic spherical spatial network with pulsing analytical signals tracing geodesic corridors.',
    captionAr: 'شبكة جغرافية كروية مترابطة تنبض بإشارات تحليلية عبر الممرات المكانية.',
    icon: Waypoints,
  },
];

export function GeospatialShowreel({ onAddVideo }: { onAddVideo?: () => void }) {
  const { lang, theme, t } = useStudio();
  const { videos } = usePortfolioData();
  const [itemIndex, setItemIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [autoLoop, setAutoLoop] = useState(true);
  const [progress, setProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const modeRef = useRef<ReelMode>(REEL_MODES[0].id);
  const prevModeRef = useRef<ReelMode>(REEL_MODES[0].id);
  const fadeRef = useRef(1);
  const playingRef = useRef(playing);
  const paletteRef = useRef({
    accent: '40, 120, 255',
    accent2: '32, 216, 232',
    ink: '244, 247, 251',
    bg: '#050B16',
    isLight: false,
  });

  type UnifiedItem =
    | { kind: 'video'; video: ShowreelVideo }
    | { kind: 'canvas'; mode: (typeof REEL_MODES)[number] };

  const items: UnifiedItem[] = useMemo(
    () => [
      ...videos.map((video): UnifiedItem => ({ kind: 'video', video })),
      ...REEL_MODES.map((mode): UnifiedItem => ({ kind: 'canvas', mode })),
    ],
    [videos]
  );

  const safeIndex = itemIndex < items.length ? itemIndex : 0;
  const currentItem = items[safeIndex];
  const isCanvas = currentItem.kind === 'canvas';
  const currentVideo = currentItem.kind === 'video' ? currentItem.video : null;

  useEffect(() => {
    if (currentItem.kind === 'canvas' && modeRef.current !== currentItem.mode.id) {
      prevModeRef.current = modeRef.current;
      modeRef.current = currentItem.mode.id;
      fadeRef.current = 0;
    }
  }, [currentItem]);

  useEffect(() => {
    playingRef.current = playing;
    if (videoElRef.current) {
      if (playing) {
        videoElRef.current.play().catch(() => {});
      } else {
        videoElRef.current.pause();
      }
    }
  }, [playing, safeIndex]);

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    paletteRef.current = {
      accent: styles.getPropertyValue('--accent-rgb').trim() || '40, 120, 255',
      accent2: styles.getPropertyValue('--accent2-rgb').trim() || '32, 216, 232',
      ink: styles.getPropertyValue('--ink-rgb').trim() || '244, 247, 251',
      bg: theme === 'light' ? '#DCE6F4' : styles.getPropertyValue('--bg-canvas').trim() || '#050B16',
      isLight: theme === 'light',
    };
  }, [theme]);

  useEffect(() => {
    if (!playing || !autoLoop || currentVideo) return;
    const step = 80;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + (step / SCENE_DURATION_MS) * 100;
        if (next >= 100) {
          setItemIndex((idx) => (idx + 1) % items.length);
          return 0;
        }
        return next;
      });
    }, step);
    return () => window.clearInterval(id);
  }, [playing, autoLoop, currentVideo, items.length]);

  const jumpTo = (idx: number) => {
    setItemIndex((idx + items.length) % items.length);
    setProgress(0);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let time = 0;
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

    const drawSatellite = (t: number, pal: typeof paletteRef.current) => {
      // Stars
      for (let i = 0; i < 60; i++) {
        const sx = ((Math.sin(i * 19.3) * 0.5 + 0.5) * width + t * (4 + (i % 5))) % width;
        const sy = (Math.cos(i * 41.7) * 0.5 + 0.5) * height * 0.65;
        ctx.fillStyle = `rgba(${pal.ink}, ${0.15 + 0.25 * Math.sin(t * 1.8 + i)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 4 === 0 ? 1.5 : 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      const cx = width * 0.5;
      const cy = height * 1.38;
      const earthR = Math.min(width, height) * 1.2;

      // Volumetric atmosphere halo
      const halo = ctx.createRadialGradient(cx, cy, earthR * 0.92, cx, cy, earthR * 1.16);
      halo.addColorStop(0, `rgba(${pal.accent}, 0)`);
      halo.addColorStop(0.35, `rgba(${pal.accent2}, ${pal.isLight ? 0.35 : 0.45})`);
      halo.addColorStop(0.6, `rgba(${pal.accent}, ${pal.isLight ? 0.14 : 0.22})`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR * 1.16, Math.PI, Math.PI * 2);
      ctx.fill();

      // Dark planet body with inner contour grid
      const body = ctx.createRadialGradient(cx, cy - earthR * 0.9, 40, cx, cy, earthR);
      body.addColorStop(0, `rgba(${pal.accent}, ${pal.isLight ? 0.22 : 0.28})`);
      body.addColorStop(0.35, pal.isLight ? '#182b47' : '#040a14');
      body.addColorStop(1, '#02050a');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, Math.PI, Math.PI * 2);
      ctx.fill();

      // Rotating meridian ticks on the curved planet surface
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, Math.PI, Math.PI * 2);
      ctx.clip();
      for (let i = -8; i <= 8; i++) {
        const offset = ((t * 0.08 + i * 0.12) % 1.8) - 0.9;
        ctx.strokeStyle = `rgba(${pal.accent2}, 0.22)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.abs(offset) * earthR * 1.1, earthR, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Bright horizon rim
      ctx.strokeStyle = `rgba(${pal.accent2}, 0.92)`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();

      // Satellite orbit arc & sweeping imaging swath
      const orbitR = earthR + Math.min(height * 0.36, 175);
      ctx.save();
      ctx.setLineDash([6, 9]);
      ctx.strokeStyle = `rgba(${pal.accent}, 0.45)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, Math.PI * 1.16, Math.PI * 1.84);
      ctx.stroke();
      ctx.restore();

      const ang = Math.PI * 1.5 + Math.sin(t * 0.52) * 0.48;
      const sx = cx + Math.cos(ang) * orbitR;
      const sy = cy + Math.sin(ang) * orbitR;

      const g1 = ang - 0.095;
      const g2 = ang + 0.095;
      const gx1 = cx + Math.cos(g1) * earthR;
      const gy1 = cy + Math.sin(g1) * earthR;
      const gx2 = cx + Math.cos(g2) * earthR;
      const gy2 = cy + Math.sin(g2) * earthR;

      const cone = ctx.createLinearGradient(sx, sy, (gx1 + gx2) * 0.5, (gy1 + gy2) * 0.5);
      cone.addColorStop(0, `rgba(${pal.accent2}, 0.48)`);
      cone.addColorStop(1, `rgba(${pal.accent2}, 0.05)`);
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(gx1, gy1);
      ctx.lineTo(gx2, gy2);
      ctx.closePath();
      ctx.fill();

      // Swept glowing swath rim
      ctx.strokeStyle = `rgba(${pal.accent2}, 1)`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, g1, g2);
      ctx.stroke();

      // Spacecraft icon
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang + Math.PI * 0.5);
      ctx.fillStyle = `rgba(${pal.accent}, 0.95)`;
      ctx.fillRect(-20, -3.5, 13, 7);
      ctx.fillRect(7, -3.5, 13, 7);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-4.5, -5.5, 9, 11);
      ctx.strokeStyle = `rgba(${pal.accent2}, 0.7)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 26 + Math.sin(t * 3.5) * 3.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const drawLidarFlyover = (t: number, pal: typeof paletteRef.current) => {
      const horizonY = height * 0.3;
      const rows = 28;
      const cols = 38;
      const scroll = (t * 0.95) % 1;

      // Sky horizon gradient glow
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 80);
      sky.addColorStop(0, pal.bg);
      sky.addColorStop(0.7, `rgba(${pal.accent}, ${pal.isLight ? 0.14 : 0.16})`);
      sky.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, horizonY + 80);

      for (let r = rows; r >= 1; r--) {
        const z = (r - scroll) / rows;
        const depth = Math.pow(z, 1.55);
        const yBase = horizonY + depth * (height - horizonY + 40);
        const spread = 0.25 + depth * 1.15;

        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const u = c / cols - 0.5;
          const worldZ = r + Math.floor(t * 0.95);
          const ridge =
            Math.sin(u * 9.5) * Math.cos(worldZ * 0.38) * 36 +
            Math.exp(-Math.pow((Math.abs(u) - 0.28) / 0.12, 2)) * 95 * Math.abs(Math.sin(worldZ * 0.25 + u * 3)) +
            Math.sin(u * 22 + worldZ * 0.6) * 10;
          const px = width * 0.5 + u * width * spread;
          const py = yBase - ridge * depth;
          if (c === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        const scanWave = Math.abs(((r - (t * 6) % rows) % rows)) < 2;
        ctx.strokeStyle = scanWave
          ? `rgba(${pal.accent2}, ${Math.min(1, depth * 1.25)})`
          : `rgba(${pal.accent}, ${Math.max(0.08, depth * 0.58)})`;
        ctx.lineWidth = scanWave ? 2.1 : 0.8 + depth * 0.7;
        ctx.stroke();
      }
    };

    const drawLayers = (t: number, pal: typeof paletteRef.current) => {
      const cx = width * 0.5 - (width >= 760 ? 70 : 0);
      const cy = height * 0.52;
      const w = Math.min(width * 0.42, 330);
      const h = w * 0.42;
      const layers = [
        { label: '04 · Vector Cartography', rgb: pal.accent2, off: -98 },
        { label: '03 · GeoAI & Analysis Grid', rgb: pal.accent, off: -32 },
        { label: '02 · Elevation Relief DEM', rgb: pal.accent, off: 34 },
        { label: '01 · Satellite Base Raster', rgb: pal.ink, off: 100 },
      ];

      // Vertical glowing alignment pillars
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = `rgba(${pal.accent2}, 0.28)`;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + side * w * 0.5, cy - 115 * (height / 500));
        ctx.lineTo(cx + side * w * 0.5, cy + 115 * (height / 500));
        ctx.stroke();
      }
      ctx.restore();

      layers.forEach((l, idx) => {
        const fy = Math.sin(t * 1.25 + idx * 0.85) * 8;
        const oy = cy + l.off * (height / 500) + fy;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, oy - h * 0.5);
        ctx.lineTo(cx + w * 0.5, oy);
        ctx.lineTo(cx, oy + h * 0.5);
        ctx.lineTo(cx - w * 0.5, oy);
        ctx.closePath();

        ctx.fillStyle = pal.isLight ? 'rgba(255,255,255,0.72)' : 'rgba(8, 15, 28, 0.85)';
        ctx.fill();
        ctx.fillStyle = `rgba(${l.rgb}, ${idx === 0 ? 0.24 : 0.13})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${l.rgb}, ${idx === 0 ? 0.98 : 0.58})`;
        ctx.lineWidth = idx === 0 ? 2 : 1.15;
        ctx.stroke();

        // Isometric sub-grid inside each plate
        ctx.strokeStyle = `rgba(${l.rgb}, 0.25)`;
        ctx.lineWidth = 0.7;
        for (let k = -2; k <= 2; k++) {
          const frac = k * 0.16;
          ctx.beginPath();
          ctx.moveTo(cx - w * 0.5 * (1 - Math.abs(frac)), oy + h * frac);
          ctx.lineTo(cx + w * 0.5 * (1 - Math.abs(frac)), oy + h * frac);
          ctx.stroke();
        }

        if (width >= 660) {
          ctx.fillStyle = `rgba(${pal.ink}, 0.92)`;
          ctx.font = '500 11px "IBM Plex Mono", monospace';
          ctx.textBaseline = 'middle';
          ctx.fillText(l.label, cx + w * 0.5 + 26, oy);
          ctx.strokeStyle = `rgba(${pal.accent2}, 0.55)`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx + w * 0.5 + 4, oy);
          ctx.lineTo(cx + w * 0.5 + 20, oy);
          ctx.stroke();
        }
        ctx.restore();
      });
    };

    const drawSpectral = (t: number, pal: typeof paletteRef.current) => {
      const cols = 26;
      const rows = 13;
      const px = Math.max(20, width * 0.05);
      const py = Math.max(24, height * 0.1);
      const cw = (width - px * 2) / cols;
      const ch = (height - py * 2) / rows;
      const sweep = ((t * 0.34) % 1.24) - 0.12;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const u = c / cols;
          const v = r / rows;
          const val = (Math.sin(u * 7.2 + t * 0.75) * Math.cos(v * 5.8 - t * 0.42) + 1) * 0.5;
          const boost = Math.exp(-Math.pow((u - sweep) / 0.075, 2));
          ctx.fillStyle =
            boost > 0.38 && val > 0.4
              ? `rgba(${pal.accent2}, ${0.32 + boost * 0.58})`
              : `rgba(${pal.accent}, ${0.07 + val * 0.3})`;
          ctx.fillRect(px + c * cw + 1.5, py + r * ch + 1.5, Math.max(2, cw - 3), Math.max(2, ch - 3));
        }
      }

      // Bright laser scan bar
      const lx = px + sweep * (width - px * 2);
      const glow = ctx.createLinearGradient(lx - 45, 0, lx + 12, 0);
      glow.addColorStop(0, `rgba(${pal.accent2}, 0)`);
      glow.addColorStop(0.8, `rgba(${pal.accent2}, 0.25)`);
      glow.addColorStop(1, `rgba(${pal.accent2}, 0.9)`);
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 45, py - 8, 57, height - py * 2 + 16);
    };

    const drawWatershed = (t: number, pal: typeof paletteRef.current) => {
      const branches = [
        [[0.1, 0.16], [0.28, 0.34], [0.46, 0.48], [0.66, 0.62], [0.9, 0.78]],
        [[0.3, 0.12], [0.36, 0.3], [0.46, 0.48]],
        [[0.52, 0.16], [0.51, 0.42], [0.66, 0.62]],
        [[0.72, 0.24], [0.66, 0.44], [0.66, 0.62]],
        [[0.12, 0.62], [0.32, 0.56], [0.52, 0.52]],
        [[0.26, 0.84], [0.46, 0.72], [0.66, 0.62]],
        [[0.62, 0.88], [0.76, 0.78], [0.9, 0.78]],
      ];

      // Subtle basin perimeter outline
      ctx.save();
      ctx.setLineDash([7, 9]);
      ctx.strokeStyle = `rgba(${pal.ink}, 0.18)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(width * 0.5, height * 0.5, width * 0.43, height * 0.4, 0.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      branches.forEach((pts, idx) => {
        ctx.beginPath();
        pts.forEach(([ux, uy], i) => {
          if (i === 0) ctx.moveTo(ux * width, uy * height);
          else ctx.lineTo(ux * width, uy * height);
        });
        ctx.strokeStyle = idx === 0 ? `rgba(${pal.accent2}, 0.78)` : `rgba(${pal.accent}, 0.48)`;
        ctx.lineWidth = idx === 0 ? 2.8 : 1.5;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Glowing flow beads racing downstream
        for (let p = 0; p < 4; p++) {
          const prog = (t * 0.34 + p * 0.25 + idx * 0.13) % 1;
          const segF = prog * (pts.length - 1);
          const s = Math.min(pts.length - 2, Math.floor(segF));
          const f = segF - s;
          const x = (pts[s][0] + (pts[s + 1][0] - pts[s][0]) * f) * width;
          const y = (pts[s][1] + (pts[s + 1][1] - pts[s][1]) * f) * height;
          ctx.beginPath();
          ctx.arc(x, y, idx === 0 ? 4.2 : 2.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${pal.accent2}, 0.96)`;
          ctx.fill();
        }
      });
    };

    const drawNetwork = (t: number, pal: typeof paletteRef.current) => {
      const n = 26;
      const pts = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + t * 0.09;
        const r = i % 3 === 0 ? 0.18 : i % 2 === 0 ? 0.31 : 0.42;
        return {
          x: width * 0.5 + Math.cos(a) * width * (r + Math.sin(t + i) * 0.025),
          y: height * 0.5 + Math.sin(a * 1.05) * height * (r + Math.cos(t + i) * 0.025),
          p: i % 4 === 0,
        };
      });

      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          const maxD = Math.min(width, height) * 0.5;
          if (d < maxD) {
            ctx.strokeStyle =
              pts[i].p || pts[j].p
                ? `rgba(${pal.accent2}, ${(1 - d / maxD) * 0.52})`
                : `rgba(${pal.accent}, ${(1 - d / maxD) * 0.35})`;
            ctx.lineWidth = pts[i].p && pts[j].p ? 1.5 : 0.85;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      pts.forEach((pt, idx) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.p ? 5 : 2.8, 0, Math.PI * 2);
        ctx.fillStyle = pt.p ? `rgba(${pal.accent2}, 0.96)` : `rgba(${pal.accent}, 0.88)`;
        ctx.fill();
        if (pt.p) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 12 + Math.sin(t * 2.8 + idx) * 4, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${pal.accent2}, 0.32)`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });
    };

    const drawScene = (mode: ReelMode, t: number, pal: typeof paletteRef.current) => {
      if (mode === 'satellite') drawSatellite(t, pal);
      else if (mode === 'lidar') drawLidarFlyover(t, pal);
      else if (mode === 'layers') drawLayers(t, pal);
      else if (mode === 'spectral') drawSpectral(t, pal);
      else if (mode === 'watershed') drawWatershed(t, pal);
      else drawNetwork(t, pal);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playingRef.current && !prefersReduced) time += dt;
      if (fadeRef.current < 1) fadeRef.current = Math.min(1, fadeRef.current + dt * 2.8);

      const pal = paletteRef.current;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural coordinate grid
      ctx.strokeStyle = `rgba(${pal.ink}, ${pal.isLight ? 0.05 : 0.032})`;
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 56) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 56) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Smooth crossfade transition between scenes
      if (fadeRef.current < 1 && prevModeRef.current !== modeRef.current) {
        ctx.save();
        ctx.globalAlpha = 1 - fadeRef.current;
        drawScene(prevModeRef.current, time, pal);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = fadeRef.current;
      drawScene(modeRef.current, time, pal);
      ctx.restore();

      // Soft cinema vignette
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.25,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, pal.isLight ? 'rgba(11,19,35,0.08)' : 'rgba(2,6,14,0.52)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      rafId = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      aria-label={t.showreel.title}
      className="relative overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(ellipse, rgba(var(--accent-rgb), 0.16) 0%, rgba(var(--accent2-rgb), 0.08) 45%, transparent 72%)',
        }}
      />
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="font-mono text-xs tabular-nums text-[var(--accent-secondary)]">
              {t.showreel.kicker}
            </p>
            <h2 className="mt-3 text-balance text-[clamp(1.85rem,3.3vw,2.75rem)] font-semibold tracking-[-0.025em] text-[var(--ink-primary)]">
              {t.showreel.title}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
            {t.showreel.desc}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.14 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        >
          {/* Scene & video tabs bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3 sm:px-6">
            <div role="tablist" className="flex flex-wrap items-center gap-1.5">
              {items.map((item, idx) => {
                const active = idx === safeIndex;
                const Icon = item.kind === 'video' ? Film : item.mode.icon;
                const label =
                  item.kind === 'video'
                    ? lang === 'ar'
                      ? item.video.titleAr
                      : item.video.titleEn
                    : lang === 'ar'
                      ? item.mode.labelAr
                      : item.mode.labelEn;
                const key = item.kind === 'video' ? item.video.id : item.mode.id;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => jumpTo(idx)}
                    className={`relative inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'text-[var(--accent-contrast)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="reel-scene-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[var(--accent-primary)]"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10 max-w-[140px] truncate">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous scene"
                onClick={() => jumpTo(safeIndex - 1)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next scene"
                onClick={() => jumpTo(safeIndex + 1)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              {currentVideo && currentVideo.kind === 'video' && (
                <button
                  type="button"
                  aria-label={muted ? 'Unmute video' : 'Mute video'}
                  onClick={() => setMuted((m) => !m)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-secondary)]"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => setAutoLoop((v) => !v)}
                aria-pressed={autoLoop}
                className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-xs font-medium transition-colors ${
                  autoLoop
                    ? 'border-[var(--accent-secondary)] text-[var(--accent-secondary)]'
                    : 'border-[var(--border-subtle)] text-[var(--ink-muted)]'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {autoLoop ? t.showreel.autoLoop : t.showreel.manual}
                </span>
              </button>
              {(!currentVideo || currentVideo.kind === 'video') && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md bg-[var(--accent-primary)] px-3 text-xs font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{playing ? t.showreel.pause : t.showreel.play}</span>
                </button>
              )}
            </div>
          </div>

          {/* Cinema stage (Canvas motion reel + Real Videos) */}
          <div className="relative aspect-[16/9] w-full max-h-[560px] bg-[#040912]">
            {/* Always keep canvas mounted so transitions remain instantaneous */}
            <canvas
              ref={canvasRef}
              className={`block h-full w-full transition-opacity duration-300 ${
                isCanvas ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            />

            {currentVideo && currentVideo.kind === 'video' && (
              <video
                ref={videoElRef}
                key={currentVideo.id}
                src={currentVideo.url}
                poster={currentVideo.poster}
                autoPlay={playing}
                loop={autoLoop && items.length === 1}
                muted={muted}
                playsInline
                controls
                onEnded={() => {
                  if (autoLoop && items.length > 1) jumpTo(safeIndex + 1);
                }}
                className="absolute inset-0 h-full w-full bg-black object-contain"
              />
            )}

            {currentVideo && currentVideo.kind === 'embed' && (
              <iframe
                key={currentVideo.id}
                src={currentVideo.url}
                title={lang === 'ar' ? currentVideo.titleAr : currentVideo.titleEn}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            )}

            {/* Subtle top corner film ticks */}
            <div aria-hidden="true" className="pointer-events-none absolute left-5 top-5 h-5 w-5 border-l border-t border-[var(--accent-secondary)]/55" />
            <div aria-hidden="true" className="pointer-events-none absolute right-5 top-5 h-5 w-5 border-r border-t border-[var(--accent-secondary)]/55" />

            {/* Auto-loop timeline progress */}
            {isCanvas && (
              <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[var(--border-subtle)]">
                <div
                  className="h-full bg-[var(--accent-secondary)] transition-[width] duration-100 ease-linear"
                  style={{ width: `${autoLoop ? progress : 0}%` }}
                />
              </div>
            )}

            {/* Caption strip + clickable segment scrubbers */}
            {isCanvas && (
              <div className="absolute inset-x-5 bottom-4 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="pointer-events-none text-xs font-medium text-[var(--ink-primary)] sm:text-sm">
                  {lang === 'ar' ? currentItem.mode.captionAr : currentItem.mode.captionEn}
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1" role="group" aria-label="Reel progress">
                    {items.map((it, idx) => (
                      <button
                        key={it.kind === 'video' ? it.video.id : it.mode.id}
                        type="button"
                        onClick={() => jumpTo(idx)}
                        aria-label={`Jump to slide ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === safeIndex
                            ? 'w-6 bg-[var(--accent-secondary)]'
                            : 'w-2 bg-[var(--ink-muted)]/40 hover:bg-[var(--ink-muted)]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="shrink-0 whitespace-nowrap font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                    {String(safeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Sleek footer bar below cinema stage for adding real video */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-5 py-3 text-xs text-[var(--ink-muted)]">
            <span>
              {currentVideo
                ? lang === 'ar'
                  ? currentVideo.captionAr
                  : currentVideo.captionEn
                : lang === 'ar'
                  ? 'اضغط على أي مشهد أو أضف فيديو MP4 أو YouTube خاص بمشاريعك'
                  : 'Select any motion scene or add your own MP4 / YouTube project videos'}
            </span>
            {onAddVideo && (
              <button
                type="button"
                onClick={onAddVideo}
                className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[var(--accent-secondary)] transition-opacity hover:opacity-80"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'إضافة فيديو' : 'Add Video'}</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
