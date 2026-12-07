import type {Variants} from 'motion/react';

/** House easing — slow out, never bouncy. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const fadeUp: Variants = {
  hidden: {opacity: 0, y: 22},
  visible: {opacity: 1, y: 0, transition: {duration: 0.7, ease: EASE}},
};

export const fadeIn: Variants = {
  hidden: {opacity: 0},
  visible: {opacity: 1, transition: {duration: 0.8, ease: EASE}},
};

export const imageReveal: Variants = {
  hidden: {opacity: 0, scale: 1.06},
  visible: {opacity: 1, scale: 1, transition: {duration: 1.05, ease: EASE}},
};

export const staggerParent: Variants = {
  hidden: {},
  visible: {transition: {staggerChildren: 0.075, delayChildren: 0.06}},
};

export const drawerPanel: Variants = {
  hidden: {x: '100%'},
  visible: {x: 0, transition: {duration: 0.42, ease: EASE}},
  exit: {x: '100%', transition: {duration: 0.32, ease: EASE}},
};

export const VIEWPORT_ONCE = {once: true, margin: '-80px'} as const;
