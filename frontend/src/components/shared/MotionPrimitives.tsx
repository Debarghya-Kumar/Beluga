import type { ReactNode, Ref } from 'react'
import { motion } from 'framer-motion'

import {
  FADE_UP_VARIANTS,
  FAST_TRANSITION,
  STAGGER_CONTAINER_VARIANTS,
} from '@/lib/motion'

interface MotionContainerProps {
  children: ReactNode
  className?: string
}

interface InteractiveCardFrameProps extends MotionContainerProps {
  ref?: Ref<HTMLDivElement>
}

export function AnimatedSection({ children, className }: MotionContainerProps) {
  return (
    <motion.div
      variants={FADE_UP_VARIANTS}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function StaggerGroup({ children, className }: MotionContainerProps) {
  return (
    <motion.div
      variants={STAGGER_CONTAINER_VARIANTS}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: MotionContainerProps) {
  return (
    <motion.div variants={FADE_UP_VARIANTS} className={className}>
      {children}
    </motion.div>
  )
}

export function InteractiveCardFrame({
  children,
  className,
  ref,
}: InteractiveCardFrameProps) {
  return (
    <motion.div
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={{ y: -2 }}
      transition={FAST_TRANSITION}
      className={className}
    >
      {children}
    </motion.div>
  )
}
