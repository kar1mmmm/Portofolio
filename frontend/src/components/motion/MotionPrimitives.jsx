import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useSpring } from 'motion/react';

export const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export const SPRING_TACTILE = {
  type: 'spring',
  stiffness: 400,
  damping: 30,
  mass: 0.8,
};

export const SPRING_PILL = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
};

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return <motion.div className="fp-scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

export function Reveal({ children, className = '', delay = 0, y = 18 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, delay, ease: EASE_SMOOTH }}
    >
      {children}
    </motion.div>
  );
}

const staggerContainerVariants = {
  hidden: {},
  visible: (stagger = 0.065) => ({
    transition: {
      staggerChildren: stagger,
      delayChildren: 0.04,
    },
  }),
};

const staggerItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: EASE_SMOOTH },
  },
};

export function StaggerGroup({ children, className = '', stagger = 0.065, immediate = false }) {
  if (immediate) {
    return (
      <motion.div
        className={className}
        variants={staggerContainerVariants}
        custom={stagger}
        initial="hidden"
        animate="visible"
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={staggerContainerVariants}
      custom={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div className={className} variants={staggerItemVariants}>
      {children}
    </motion.div>
  );
}

export function AnimatedProgressBar({ now, ariaLabel, className = '' }) {
  const prefersReduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Number(now) || 0));

  return (
    <div className={`progress fp-progress ${className}`.trim()}>
      <motion.div
        className="progress-bar"
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        initial={prefersReduced ? { width: `${clamped}%` } : { width: '0%' }}
        whileInView={{ width: `${clamped}%` }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.65, ease: EASE_SMOOTH }}
      />
    </div>
  );
}

export function AnimatedCounter({ value }) {
  const numericValue = Number(value);
  const isNumeric = Number.isFinite(numericValue);
  const prefersReduced = useReducedMotion();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(isNumeric && !prefersReduced ? 0 : value);

  useEffect(() => {
    if (!isNumeric) {
      setDisplay(value);
      return;
    }
    if (prefersReduced || !isInView) {
      if (prefersReduced) setDisplay(numericValue);
      return;
    }

    let frameId = 0;
    const duration = 620;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * numericValue));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isNumeric, numericValue, prefersReduced, isInView, value]);

  return <span ref={ref}>{display}</span>;
}
