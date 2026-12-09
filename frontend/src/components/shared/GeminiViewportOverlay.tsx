import { AnimatePresence, motion } from 'framer-motion'

import { SECTION_TRANSITION } from '@/lib/motion'

interface GeminiViewportOverlayProps {
  active: boolean
  thinking?: boolean
}

/**
 * Non-blocking Gemini-style perimeter halo shown on the main content panel while AI observes the page.
 */
export function GeminiViewportOverlay({
  active,
  thinking = false,
}: GeminiViewportOverlayProps) {
  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key="gemini-viewport-overlay"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={SECTION_TRANSITION}
          className="pointer-events-none absolute inset-0 z-30 overflow-clip rounded-[inherit]"
        >
          {/* Sticky viewport-hugging inner ambient glow so top and bottom edges stay softly lit on long scrolls */}
          <div className="sticky top-0 h-0 w-full overflow-visible">
            <div
              className="h-svh w-full transition-opacity duration-300 md:h-[calc(100svh-1rem)]"
              style={{
                boxShadow: thinking
                  ? 'inset 0 0 36px -6px rgba(66, 133, 244, 0.34), inset 0 0 24px -6px rgba(139, 92, 246, 0.28), inset 0 -14px 28px -10px rgba(217, 101, 112, 0.22)'
                  : 'inset 0 0 28px -8px rgba(66, 133, 244, 0.24), inset 0 0 18px -6px rgba(139, 92, 246, 0.18), inset 0 -10px 22px -10px rgba(56, 189, 248, 0.16)',
              }}
            />
          </div>

          {/* Soft diffused inward halo around the rounded container edges */}
          <div
            data-blurred="true"
            data-thinking={thinking ? 'true' : 'false'}
            className="gemini-gradient-border absolute inset-0 rounded-[inherit] opacity-45 blur-[6px] transition-opacity duration-300 dark:opacity-55"
          />

          {/* Crisp animated multi-color Gemini perimeter border */}
          <div
            data-thinking={thinking ? 'true' : 'false'}
            className="gemini-gradient-border absolute inset-0 rounded-[inherit] opacity-85 transition-opacity duration-300 dark:opacity-95"
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
