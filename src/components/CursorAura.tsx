import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Refined desktop-only ambient cursor light and precision reticle.
 * GPU transform/opacity only, zero interference with clicks or text selection.
 */
export function CursorAura() {
  const [enabled, setEnabled] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);

  const glowX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.45 });
  const glowY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.45 });

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.25 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.25 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);
      const target = e.target as HTMLElement | null;
      setHoverInteractive(Boolean(target?.closest('a, button, [role="tab"], input, select, textarea')));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [mouseX, mouseY, visible]);

  if (!enabled) return null;

  return (
    <>
      {/* Soft ambient radial illumination gliding beneath foreground content */}
      <motion.div
        aria-hidden="true"
        style={{
          x: glowX,
          y: glowY,
          opacity: visible ? 1 : 0,
          background:
            'radial-gradient(circle, rgba(var(--accent2-rgb), 0.11) 0%, rgba(var(--accent-rgb), 0.05) 38%, transparent 70%)',
        }}
        className="pointer-events-none fixed left-0 top-0 z-[5] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-300 will-change-transform"
      />

      {/* Razor-thin cartographic crosshair ring expanding over interactive targets */}
      <motion.div
        aria-hidden="true"
        style={{
          x: ringX,
          y: ringY,
          opacity: visible ? 0.78 : 0,
        }}
        animate={{
          scale: hoverInteractive ? 1.65 : 1,
          borderColor: hoverInteractive
            ? 'rgba(var(--accent2-rgb), 0.85)'
            : 'rgba(var(--accent2-rgb), 0.32)',
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        className="pointer-events-none fixed left-0 top-0 z-[60] h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border will-change-transform"
      />
    </>
  );
}
