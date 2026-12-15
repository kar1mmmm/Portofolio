import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useSpring } from 'motion/react';

export const EASE_SMOOTH = [0.16, 1, 0.3, 1];

export const SPRING_PILL = {
  type: 'spring',
  stiffness: 460,
  damping: 38,
};

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 34,
    restDelta: 0.001,
  });

  return <motion.div className="fp-scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

/**
 * Momen gerak unggulan di Hero: masked reveal bertahap untuk tipografi & header.
 */
export function HeroMaskReveal({ children, className = '', delay = 0.08 }) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12, clipPath: 'inset(0 0 22% 0)' }}
      animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 0.52, delay, ease: EASE_SMOOTH }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Momen gerak unggulan di Hero: shutter reveal halus pada bingkai viewport utama.
 */
export function HeroShutterFrame({ children, className = '', delay = 0.2 }) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, clipPath: 'inset(0 0 10% 0)' }}
      animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 0.58, delay, ease: EASE_SMOOTH }}
    >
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
        transition={{ duration: 0.6, ease: EASE_SMOOTH }}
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
    const duration = 560;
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

  return (
    <span ref={ref} className="fp-tabular">
      {display}
    </span>
  );
}
