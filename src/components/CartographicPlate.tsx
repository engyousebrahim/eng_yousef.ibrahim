import { useEffect, useState } from 'react';
import type { MapProject, PlateStyle } from '../types/portfolio';
import { useResolvedImage } from '../utils/mapImageStore';

interface CartographicPlateProps {
  project: MapProject;
  /** Override image URL (e.g. for before/after comparison layers) */
  imageSrc?: string;
  /** Use full-frame fit so original legends and neatlines are never cropped */
  preserveFullFrame?: boolean;
  /** Subtle label shown when displaying an archival placeholder plate */
  showSlotCaption?: boolean;
  /** Optional variant for comparison preview plates before upload */
  comparisonVariant?: 'before' | 'after';
  className?: string;
}

function PlateArtwork({
  style,
  variant,
}: {
  style: PlateStyle;
  variant?: 'before' | 'after';
}) {
  const strokeMain = variant === 'after' ? '#20D8E8' : '#2878FF';
  const strokeMuted = 'rgba(154, 167, 184, 0.22)';
  const strokeFine = 'rgba(244, 247, 251, 0.08)';

  return (
    <svg
      viewBox="0 0 800 520"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`grid-${style}-${variant ?? 'std'}`}
          width="80"
          height="80"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 80 0 L 0 0 0 80"
            fill="none"
            stroke="rgba(244,247,251,0.045)"
            strokeWidth="1"
          />
        </pattern>
        <radialGradient
          id={`glow-${style}-${variant ?? 'std'}`}
          cx="50%"
          cy="48%"
          r="56%"
        >
          <stop offset="0%" stopColor={strokeMain} stopOpacity="0.14" />
          <stop offset="65%" stopColor="#0D1526" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#080F1C" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="800" height="520" fill="#0A1221" />
      <rect width="800" height="520" fill={`url(#grid-${style}-${variant ?? 'std'})`} />
      <rect width="800" height="520" fill={`url(#glow-${style}-${variant ?? 'std'})`} />

      {/* Outer neatline and corner ticks */}
      <rect
        x="24"
        y="24"
        width="752"
        height="472"
        fill="none"
        stroke="rgba(244,247,251,0.12)"
        strokeWidth="1"
      />
      {[
        [24, 24, 1, 1],
        [776, 24, -1, 1],
        [24, 496, 1, -1],
        [776, 496, -1, -1],
      ].map(([x, y, dx, dy], idx) => (
        <g key={idx} stroke="rgba(32,216,232,0.55)" strokeWidth="1.2">
          <line x1={x} y1={y} x2={x + dx * 16} y2={y} />
          <line x1={x} y1={y} x2={x} y2={y + dy * 16} />
        </g>
      ))}

      {/* Distinct mathematical plate art per GIS discipline */}
      {style === 'contour' && (
        <g fill="none">
          {[1.0, 0.82, 0.65, 0.49, 0.34, 0.21].map((s, i) => (
            <ellipse
              key={i}
              cx={370 + i * 11}
              cy={255 - i * 6}
              rx={285 * s}
              ry={168 * s}
              transform={`rotate(${-14 + i * 3} ${370 + i * 11} ${255 - i * 6})`}
              stroke={i === 3 ? '#20D8E8' : i < 2 ? strokeMuted : 'rgba(40,120,255,0.42)'}
              strokeOpacity={i === 3 ? 0.65 : 0.75 - i * 0.06}
              strokeWidth={i === 3 ? 1.5 : 1}
            />
          ))}
          {[0.58, 0.4, 0.24].map((s, i) => (
            <ellipse
              key={`b-${i}`}
              cx={545 - i * 6}
              cy={315 - i * 4}
              rx={125 * s}
              ry={84 * s}
              transform={`rotate(22 ${545 - i * 6} ${315 - i * 4})`}
              stroke={i === 2 ? '#20D8E8' : 'rgba(154,167,184,0.28)'}
              strokeWidth={1}
            />
          ))}
          <line x1="24" y1="255" x2="776" y2="255" stroke={strokeFine} strokeDasharray="4 6" />
          <line x1="400" y1="24" x2="400" y2="496" stroke={strokeFine} strokeDasharray="4 6" />
        </g>
      )}

      {style === 'spectral' && (
        <g>
          {Array.from({ length: 12 }).map((_, r) =>
            Array.from({ length: 18 }).map((__, c) => {
              const x = 68 + c * 37;
              const y = 66 + r * 33;
              const wave =
                Math.sin(c * 0.48 + (variant === 'after' ? 1.4 : 0)) *
                Math.cos(r * 0.55);
              const val = (wave + 1) / 2;
              const isHighlight = variant === 'after' ? val > 0.66 : val > 0.72;
              return (
                <rect
                  key={`${r}-${c}`}
                  x={x}
                  y={y}
                  width="32"
                  height="28"
                  fill={
                    isHighlight
                      ? variant === 'after'
                        ? 'rgba(32, 216, 232, 0.30)'
                        : 'rgba(40, 120, 255, 0.30)'
                      : `rgba(40, 120, 255, ${0.03 + val * 0.14})`
                  }
                  stroke="rgba(244,247,251,0.06)"
                  strokeWidth="0.6"
                />
              );
            })
          )}
          <line
            x1="68"
            y1="448"
            x2="729"
            y2="448"
            stroke="rgba(32,216,232,0.45)"
            strokeWidth="1"
          />
        </g>
      )}

      {style === 'relief' && (
        <g fill="none">
          {Array.from({ length: 15 }).map((_, i) => {
            const baseY = 120 + i * 24;
            const d = Array.from({ length: 34 })
              .map((__, s) => {
                const x = 52 + s * 21.2;
                const peak1 =
                  Math.exp(-Math.pow((x - 310) / 110, 2)) *
                  (88 - Math.abs(i - 6) * 7.5);
                const peak2 =
                  Math.exp(-Math.pow((x - 535) / 86, 2)) *
                  (66 - Math.abs(i - 8) * 6.5);
                const ridge = Math.sin(x * 0.025 + i * 0.4) * 6;
                const y = baseY - Math.max(0, peak1) - Math.max(0, peak2) + ridge;
                return `${s === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <path
                key={i}
                d={d}
                stroke={i === 6 || i === 9 ? '#20D8E8' : i % 2 === 0 ? 'rgba(40,120,255,0.42)' : strokeMuted}
                strokeWidth={i === 6 ? 1.4 : 1}
              />
            );
          })}
        </g>
      )}

      {style === 'watershed' && (
        <g fill="none" strokeLinecap="round">
          <path
            d="M 140 80 C 260 65 440 85 570 115 C 685 142 710 275 635 375 C 565 462 340 468 205 420 C 90 380 75 180 140 80 Z"
            stroke="rgba(154,167,184,0.28)"
            strokeDasharray="6 6"
            strokeWidth="1.2"
          />
          <path
            d="M 165 110 Q 250 185 320 220 T 465 305 T 625 365"
            stroke="#20D8E8"
            strokeWidth="2.1"
            strokeOpacity="0.82"
          />
          {[
            'M 235 90 Q 275 155 320 220',
            'M 380 86 Q 355 155 320 220',
            'M 490 125 Q 450 220 465 305',
            'M 615 210 Q 535 260 465 305',
            'M 155 290 Q 290 295 395 264',
            'M 245 395 Q 360 350 465 305',
            'M 515 415 Q 525 375 545 342',
          ].map((d, i) => (
            <path
              key={i}
              d={d}
              stroke="rgba(40,120,255,0.62)"
              strokeWidth={i % 2 === 0 ? 1.25 : 0.95}
            />
          ))}
          {[[320, 220], [465, 305], [545, 342]].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="3.2"
              fill="#0A1221"
              stroke="#20D8E8"
              strokeWidth="1.4"
            />
          ))}
        </g>
      )}

      {style === 'environmental' && (
        <g fill="none">
          {[42, 86, 130, 174, 218].map((r, i) => (
            <circle
              key={i}
              cx="400"
              cy="260"
              r={r}
              stroke={i === 2 ? '#20D8E8' : 'rgba(40,120,255,0.28)'}
              strokeDasharray={i % 2 === 1 ? '4 8' : undefined}
              strokeWidth={i === 2 ? 1.3 : 0.9}
            />
          ))}
          <path
            d="M 110 340 C 215 160 355 410 475 215 C 555 88 645 275 710 185"
            stroke="#20D8E8"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />
          <path
            d="M 110 370 C 235 205 345 435 490 250 C 575 140 650 310 710 225"
            stroke="rgba(40,120,255,0.45)"
            strokeWidth="1"
          />
        </g>
      )}

      {style === 'lulc' && (
        <g stroke="rgba(244,247,251,0.12)" strokeWidth="0.9">
          <polygon points="85,78 295,62 340,185 160,210 72,145" fill="rgba(40,120,255,0.18)" />
          <polygon points="295,62 520,74 475,196 340,185" fill="rgba(32,216,232,0.14)" />
          <polygon points="520,74 715,96 690,260 475,196" fill="rgba(40,120,255,0.08)" />
          <polygon points="72,145 160,210 210,360 94,398 58,280" fill="rgba(154,167,184,0.09)" />
          <polygon points="160,210 340,185 410,320 210,360" fill="rgba(32,216,232,0.09)" />
          <polygon points="340,185 475,196 555,345 410,320" fill="rgba(40,120,255,0.22)" />
          <polygon points="475,196 690,260 722,425 555,345" fill="rgba(154,167,184,0.07)" />
          <polygon points="210,360 410,320 555,345 495,452 245,442" fill="rgba(40,120,255,0.12)" />
        </g>
      )}

      {style === 'urban' && (
        <g>
          <g stroke="rgba(154,167,184,0.18)" strokeWidth="0.9">
            {[110, 175, 240, 305, 370, 435, 500, 565, 630, 695].map((x) => (
              <line key={`v-${x}`} x1={x} y1="58" x2={x} y2="462" />
            ))}
            {[100, 160, 220, 280, 340, 400, 460].map((y) => (
              <line key={`h-${y}`} x1="58" y1={y} x2="742" y2={y} />
            ))}
          </g>
          <path
            d="M 58 340 L 240 280 L 435 280 L 630 160 L 742 160"
            fill="none"
            stroke="#20D8E8"
            strokeWidth="2.1"
          />
          <path
            d="M 175 58 L 240 220 L 435 280 L 500 462"
            fill="none"
            stroke="#2878FF"
            strokeWidth="1.7"
          />
          <rect
            x="240"
            y="220"
            width="130"
            height="60"
            fill="rgba(40,120,255,0.2)"
            stroke="rgba(32,216,232,0.5)"
          />
          <rect
            x="435"
            y="160"
            width="130"
            height="120"
            fill="rgba(32,216,232,0.09)"
            stroke="rgba(40,120,255,0.45)"
          />
        </g>
      )}

      {style === 'spatial' && (
        <g>
          {[
            [170, 155],
            [295, 115],
            [455, 148],
            [610, 128],
            [240, 285],
            [410, 255],
            [565, 295],
            [315, 402],
            [510, 408],
          ].map(([cx, cy], idx, pts) => (
            <g key={idx}>
              {pts.slice(idx + 1).map(([nx, ny], j) => {
                const d = Math.hypot(nx - cx, ny - cy);
                if (d > 215) return null;
                return (
                  <line
                    key={j}
                    x1={cx}
                    y1={cy}
                    x2={nx}
                    y2={ny}
                    stroke={d < 170 ? 'rgba(32,216,232,0.38)' : 'rgba(40,120,255,0.24)'}
                    strokeWidth="1"
                  />
                );
              })}
              <circle
                cx={cx}
                cy={cy}
                r={idx === 5 ? 36 : 22}
                fill="none"
                stroke={idx === 5 ? 'rgba(32,216,232,0.35)' : 'rgba(40,120,255,0.2)'}
              />
              <circle
                cx={cx}
                cy={cy}
                r={idx === 5 ? 5 : 3.6}
                fill={idx === 5 ? '#20D8E8' : '#2878FF'}
              />
            </g>
          ))}
        </g>
      )}

      {style === 'modeling' && (
        <g fill="none">
          {Array.from({ length: 11 }).map((_, row) => {
            const pts = Array.from({ length: 15 }).map((__, col) => {
              const u = col / 14;
              const v = row / 10;
              const z =
                Math.sin(u * Math.PI * 2.1) * Math.cos(v * Math.PI * 1.4) * 34 +
                Math.exp(-Math.pow((u - 0.55) / 0.25, 2) - Math.pow((v - 0.45) / 0.25, 2)) * 58;
              const x = 110 + u * 470 + v * 120;
              const y = 140 + v * 255 - z;
              return `${col === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
            });
            return (
              <path
                key={`r-${row}`}
                d={pts.join(' ')}
                stroke={row === 5 ? '#20D8E8' : 'rgba(40,120,255,0.45)'}
                strokeWidth={row === 5 ? 1.4 : 0.9}
              />
            );
          })}
          {Array.from({ length: 15 }).map((_, col) => {
            const pts = Array.from({ length: 11 }).map((__, row) => {
              const u = col / 14;
              const v = row / 10;
              const z =
                Math.sin(u * Math.PI * 2.1) * Math.cos(v * Math.PI * 1.4) * 34 +
                Math.exp(-Math.pow((u - 0.55) / 0.25, 2) - Math.pow((v - 0.45) / 0.25, 2)) * 58;
              const x = 110 + u * 470 + v * 120;
              const y = 140 + v * 255 - z;
              return `${row === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
            });
            return (
              <path
                key={`c-${col}`}
                d={pts.join(' ')}
                stroke="rgba(154,167,184,0.18)"
                strokeWidth="0.75"
              />
            );
          })}
        </g>
      )}

      {style === 'specialized' && (
        <g fill="none">
          <circle cx="400" cy="260" r="165" stroke="rgba(154,167,184,0.22)" />
          <circle cx="400" cy="260" r="118" stroke="rgba(40,120,255,0.34)" strokeDasharray="3 5" />
          <circle cx="400" cy="260" r="72" stroke="#20D8E8" strokeOpacity="0.58" />
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={400 + Math.cos(ang) * 24}
                y1={260 + Math.sin(ang) * 24}
                x2={400 + Math.cos(ang) * 185}
                y2={260 + Math.sin(ang) * 185}
                stroke={i % 3 === 0 ? 'rgba(32,216,232,0.4)' : 'rgba(154,167,184,0.14)'}
                strokeWidth="0.9"
              />
            );
          })}
          <path d="M 400 220 L 410 260 L 400 300 L 390 260 Z" fill="rgba(32,216,232,0.4)" />
        </g>
      )}

      {/* Subtle scale bar tick graphic along lower-left neatline */}
      <g stroke="rgba(244,247,251,0.35)" strokeWidth="1">
        <line x1="48" y1="470" x2="148" y2="470" />
        <line x1="48" y1="464" x2="48" y2="470" />
        <line x1="98" y1="466" x2="98" y2="470" />
        <line x1="148" y1="464" x2="148" y2="470" />
      </g>
    </svg>
  );
}

export function CartographicPlate({
  project,
  imageSrc,
  preserveFullFrame = false,
  showSlotCaption = true,
  comparisonVariant,
  className = '',
}: CartographicPlateProps) {
  const rawSrc = imageSrc ?? project.thumbnail ?? project.image;
  const resolvedSrc = useResolvedImage(rawSrc);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [rawSrc]);

  const shouldRenderImage = Boolean(resolvedSrc) && !failed;

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#0A1221] ${className}`}>
      {shouldRenderImage ? (
        <img
          src={resolvedSrc}
          alt={`${project.title} — ${project.category}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full select-none ${
            preserveFullFrame ? 'object-contain p-3 sm:p-5' : 'object-cover'
          }`}
        />
      ) : (
        <>
          <PlateArtwork style={project.plateStyle} variant={comparisonVariant} />
          {showSlotCaption && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#080F1C]/90 via-[#080F1C]/40 to-transparent px-5 pb-4 pt-10">
              <span className="font-mono text-[11px] tracking-wide tabular-nums text-[#9AA7B8]">
                Plate {project.plateNumber}
              </span>
              <span className="text-[11px] font-medium text-[#C6D0DE]/85">
                {comparisonVariant === 'before'
                  ? 'Baseline layer preview'
                  : comparisonVariant === 'after'
                    ? 'Comparison layer preview'
                    : 'Awaiting map upload'}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
