import { useScroll, useSpring, motion } from 'framer-motion';

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        background:
          'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), var(--accent-primary))',
      }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left"
    />
  );
}
