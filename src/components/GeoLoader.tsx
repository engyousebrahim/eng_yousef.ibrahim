import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStudio } from '../context/StudioContext';
import { GeoLogo } from './GeoLogo';

export function GeoLoader() {
  const { t } = useStudio();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 900);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.58, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--bg-canvas)]"
        >
          {/* Ambient radial glow */}
          <div
            className="pointer-events-none absolute h-80 w-80 rounded-full opacity-35 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(var(--accent-rgb), 0.55) 0%, rgba(var(--accent2-rgb), 0.22) 55%, transparent 75%)',
            }}
          />

          <motion.div
            initial={{ scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0, y: -18 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <GeoLogo size={74} animate />
            </motion.div>

            <div className="mt-6 overflow-hidden">
              <motion.p
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.48, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]"
              >
                {t.name}
              </motion.p>
            </div>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 h-[1.5px] w-48 origin-center bg-gradient-to-r from-transparent via-[var(--accent-secondary)] to-transparent"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
