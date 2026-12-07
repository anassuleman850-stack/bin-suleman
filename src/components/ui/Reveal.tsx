import {motion, useReducedMotion} from 'motion/react';
import type {ReactNode} from 'react';
import {EASE} from '../../lib/motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}

/** Viewport-once entrance. Respects the user's reduced-motion preference. */
export function Reveal({children, className, delay = 0, y = 22, duration = 0.7}: RevealProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduced ? false : {opacity: 0, y}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, margin: '-70px'}}
      transition={{duration, ease: EASE, delay}}
    >
      {children}
    </motion.div>
  );
}
