import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  lift?: boolean;
}

export function SpotlightCard({
  children,
  className = '',
  lift = true,
}: SpotlightCardProps) {
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <motion.div
      onPointerMove={handleMove}
      onPointerLeave={() => setPos((p) => ({ ...p, active: false }))}
      whileHover={lift ? { y: -4 } : undefined}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className={`relative will-change-transform ${className}`}
    >
      {children}

      {/* Soft interior radial specular sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(460px circle at ${pos.x}% ${pos.y}%, rgba(var(--accent2-rgb), 0.13), transparent 62%)`,
        }}
      />

      {/* Razor-sharp cursor-tracking glowing border ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] p-[1px] transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${pos.x}% ${pos.y}%, rgba(var(--accent2-rgb), 0.65), rgba(var(--accent-rgb), 0.22) 45%, transparent 72%)`,
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
    </motion.div>
  );
}
