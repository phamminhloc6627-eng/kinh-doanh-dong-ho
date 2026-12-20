import { useCallback } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { LUXURY_EASE } from '../utils/uiHelpers';

export const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#b58d24] via-[#f5de93] to-[#d4af37] origin-left z-[70] pointer-events-none"
    />
  );
};

export const PageTransition = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.45, ease: LUXURY_EASE }}
    className={className}
  >
    {children}
  </motion.div>
);

export const Reveal = ({
  children,
  delay = 0,
  duration = 0.7,
  y = 28,
  x = 0,
  className = '',
  once = true,
}) => (
  <motion.div
    initial={{ opacity: 0, y, x }}
    whileInView={{ opacity: 1, y: 0, x: 0 }}
    viewport={{ once, amount: 0.12 }}
    transition={{ duration, delay, ease: LUXURY_EASE }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerContainer = ({ children, className = '', staggerDelay = 0.08 }) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.08 }}
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: staggerDelay,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className = '' }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 26, scale: 0.98 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.65, ease: LUXURY_EASE },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const SpotlightCard = ({ children, className = '', ...props }) => {
  const handleMouseMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
  }, []);

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`spotlight-card gold-glow-hover ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const ProductSkeletonGrid = ({ count = 4 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-3xl bg-[#11141d] border border-white/[0.06] overflow-hidden p-3"
      >
        <div className="aspect-square rounded-2xl skeleton-shimmer mb-4" />
        <div className="px-2 pb-2 space-y-3">
          <div className="h-3 w-20 rounded-full skeleton-shimmer" />
          <div className="h-5 w-4/5 rounded-full skeleton-shimmer" />
          <div className="flex items-center justify-between pt-2">
            <div className="h-5 w-28 rounded-full skeleton-shimmer" />
            <div className="h-9 w-9 rounded-full skeleton-shimmer" />
          </div>
        </div>
      </div>
    ))}
  </div>
);
