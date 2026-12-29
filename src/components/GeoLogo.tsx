import { motion } from 'framer-motion';

interface GeoLogoProps {
  size?: number;
  className?: string;
  animate?: boolean;
}

/**
 * Custom geospatial brand monogram mark that inherits live CSS theme accents.
 */
export function GeoLogo({ size = 36, className = '', animate = true }: GeoLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Outer orbital ring */}
      <circle
        cx="24"
        cy="24"
        r="20"
        stroke="var(--accent-secondary)"
        strokeWidth="1.6"
        strokeOpacity="0.92"
      />

      {/* Tilted elliptical orbit */}
      <motion.ellipse
        cx="24"
        cy="24"
        rx="20"
        ry="7.5"
        transform="rotate(-24 24 24)"
        stroke="var(--accent-primary)"
        strokeWidth="1.25"
        strokeOpacity="0.72"
        initial={animate ? { pathLength: 0.4, opacity: 0.4 } : false}
        animate={animate ? { pathLength: 1, opacity: 0.85 } : undefined}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Meridian arc */}
      <ellipse
        cx="24"
        cy="24"
        rx="9.5"
        ry="20"
        stroke="var(--ink-primary)"
        strokeWidth="0.9"
        strokeOpacity="0.28"
      />

      {/* Equator hairline */}
      <line
        x1="4"
        y1="24"
        x2="44"
        y2="24"
        stroke="var(--ink-primary)"
        strokeWidth="0.8"
        strokeOpacity="0.2"
      />

      {/* Central surveyor compass diamond */}
      <path
        d="M24 12.5L28 24L24 35.5L20 24L24 12.5Z"
        fill="var(--bg-surface)"
        stroke="var(--accent-primary)"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path d="M24 12.5L28 24H20L24 12.5Z" fill="var(--accent-secondary)" fillOpacity="0.9" />
      <circle cx="24" cy="24" r="1.8" fill="var(--bg-canvas)" />
    </svg>
  );
}
