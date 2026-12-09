import type { Transition, Variants } from 'framer-motion'

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const

export const FAST_TRANSITION: Transition = {
  duration: 0.18,
  ease: EASE_OUT_EXPO,
}

export const SECTION_TRANSITION: Transition = {
  duration: 0.24,
  ease: EASE_OUT_EXPO,
}

export const FADE_UP_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SECTION_TRANSITION,
  },
}

export const STAGGER_CONTAINER_VARIANTS: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
    },
  },
}
