import { motion } from 'framer-motion'
import { cn } from 'cn'

/**
 * React Bits-style radial-masked dot matrix background.
 */
export function DotGridBackground({
  variant = 'neutral',
  className,
}: {
  variant?: 'neutral' | 'accent'
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        className,
      )}
    >
      <div
        className={cn(
          'absolute inset-0 [mask-image:radial-gradient(ellipse_70%_65%_at_50%_50%,#000_55%,transparent_100%)]',
          variant === 'accent'
            ? 'bg-[radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--primary)_22%,transparent)_1px,transparent_0)] [background-size:24px_24px]'
            : 'bg-[radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--foreground)_14%,transparent)_1px,transparent_0)] [background-size:22px_22px]',
        )}
      />
    </div>
  )
}

/**
 * React Bits-style animated drifting grid squares background.
 */
export function SquaresBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        className,
      )}
    >
      <motion.div
        animate={{ backgroundPosition: ['0px 0px', '48px 48px'] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--foreground)_6%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--foreground)_6%,transparent)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_75%_70%_at_50%_50%,#000_45%,transparent_100%)]"
      />
    </div>
  )
}

/**
 * Aceternity UI-style architectural grid with animated light beams.
 */
export function GridBeamsBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        className,
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--foreground)_5%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--foreground)_5%,transparent)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_50%,#000_50%,transparent_100%)]" />
      <motion.div
        initial={{ x: '-20%', opacity: 0 }}
        animate={{ x: '120%', opacity: [0, 0.7, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', repeatDelay: 2 }}
        className="absolute top-1/4 left-0 h-px w-64 bg-gradient-to-r from-transparent via-primary/50 to-transparent"
      />
      <motion.div
        initial={{ y: '-20%', opacity: 0 }}
        animate={{ y: '120%', opacity: [0, 0.6, 0] }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 2.5,
          repeatDelay: 2,
        }}
        className="absolute top-0 right-1/3 h-64 w-px bg-gradient-to-b from-transparent via-orange-500/45 to-transparent"
      />
    </div>
  )
}

/**
 * Aceternity UI-style soft radial spotlight glow.
 */
export function SpotlightBackground({
  align = 'center',
  className,
}: {
  align?: 'left' | 'center' | 'right'
  className?: string
}) {
  const positionClass =
    align === 'left'
      ? '-top-24 left-1/4 -translate-x-1/2'
      : align === 'right'
        ? '-top-24 right-1/4 translate-x-1/2'
        : '-top-24 left-1/2 -translate-x-1/2'

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        className,
      )}
    >
      <motion.div
        animate={{ opacity: [0.45, 0.75, 0.45], scale: [1, 1.06, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className={cn(
          'absolute h-[420px] w-[620px] rounded-full bg-radial from-primary/15 via-primary/5 to-transparent blur-3xl dark:from-primary/20',
          positionClass,
        )}
      />
    </div>
  )
}

/**
 * React Bits-style gentle SVG wave lines background.
 */
export function WavesBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-45 dark:opacity-35',
        className,
      )}
    >
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <motion.path
          d="M0,160 C320,90 640,230 960,160 C1200,110 1340,180 1440,150"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-foreground/10"
          animate={{
            d: [
              'M0,160 C320,90 640,230 960,160 C1200,110 1340,180 1440,150',
              'M0,180 C340,220 660,100 980,170 C1220,210 1350,120 1440,165',
              'M0,160 C320,90 640,230 960,160 C1200,110 1340,180 1440,150',
            ],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M0,220 C360,260 720,140 1080,210 C1280,245 1380,185 1440,200"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-primary/15"
          animate={{
            d: [
              'M0,220 C360,260 720,140 1080,210 C1280,245 1380,185 1440,200',
              'M0,200 C340,140 700,250 1060,190 C1260,160 1370,220 1440,185',
              'M0,220 C360,260 720,140 1080,210 C1280,245 1380,185 1440,200',
            ],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </div>
  )
}

const PARTICLE_DOTS = [
  { x: '10%', y: '22%', size: 4, duration: 7, delay: 0 },
  { x: '24%', y: '68%', size: 3, duration: 9, delay: 1 },
  { x: '38%', y: '30%', size: 5, duration: 8, delay: 0.5 },
  { x: '54%', y: '76%', size: 3, duration: 10, delay: 1.5 },
  { x: '68%', y: '18%', size: 4, duration: 7.5, delay: 2 },
  { x: '82%', y: '58%', size: 5, duration: 8.5, delay: 0.8 },
  { x: '90%', y: '28%', size: 3, duration: 9.5, delay: 1.8 },
] as const

/**
 * React Bits-style floating ambient particles background.
 */
const ASCII_ROWS = [
  '  .  :  +  *  /  \\  #  =  ~  .  :  +  *  /  \\  #  =  ~  .  :  +  *  /  \\  #  =  ~  .  :  +  *  /  \\  #  =  ~',
  '  0  1  <  >  :  .  +  -  |  0  1  <  >  :  .  +  -  |  0  1  <  >  :  .  +  -  |  0  1  <  >  :  .  +  -  |',
  '  ~  =  *  +  .  /  \\  :  @  ~  =  *  +  .  /  \\  :  @  ~  =  *  +  .  /  \\  :  @  ~  =  *  +  .  /  \\  :  @',
  '  :  .  +  #  %  =  -  /  \\  :  .  +  #  %  =  -  /  \\  :  .  +  #  %  =  -  /  \\  :  .  +  #  %  =  -  /  \\',
  '  /  \\  |  _  .  :  *  +  ~  /  \\  |  _  .  :  *  +  ~  /  \\  |  _  .  :  *  +  ~  /  \\  |  _  .  :  *  +  ~',
  '  +  *  =  0  1  :  .  <  >  +  *  =  0  1  :  .  <  >  +  *  =  0  1  :  .  <  >  +  *  =  0  1  :  .  <  >',
] as const

/**
 * Subtle masked ASCII character texture background.
 */
export function AsciiBackground({
  variant = 'subtle',
  className,
}: {
  variant?: 'subtle' | 'dense'
  className?: string
}) {
  const rows = variant === 'dense' ? [...ASCII_ROWS, ...ASCII_ROWS, ...ASCII_ROWS] : [...ASCII_ROWS, ...ASCII_ROWS]

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none',
        className,
      )}
    >
      <motion.div
        animate={{ opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="flex h-full w-full flex-col justify-between py-6 font-mono text-[11px] leading-[1.6] tracking-[0.35em] whitespace-pre text-foreground/[0.06] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_50%,#000_40%,transparent_100%)] dark:text-foreground/[0.08]"
      >
        {rows.map((row, index) => (
          <div key={index} className={index % 2 === 1 ? 'translate-x-4' : ''}>
            {row}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

/**
 * Soft multi-stop ambient gradient wash background.
 */
export function GradientWashBackground({
  variant = 'cool',
  className,
}: {
  variant?: 'cool' | 'warm'
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        className,
      )}
    >
      {variant === 'cool' ? (
        <>
          <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-radial from-indigo-500/12 via-cyan-500/5 to-transparent blur-3xl dark:from-indigo-500/18 dark:via-cyan-400/8" />
          <div className="absolute -right-24 -bottom-32 h-96 w-96 rounded-full bg-radial from-emerald-500/12 via-teal-500/5 to-transparent blur-3xl dark:from-emerald-400/16 dark:via-teal-400/8" />
        </>
      ) : (
        <>
          <div className="absolute -top-28 right-1/4 h-96 w-96 rounded-full bg-radial from-orange-500/12 via-amber-500/5 to-transparent blur-3xl dark:from-orange-500/18 dark:via-amber-400/8" />
          <div className="absolute -bottom-28 left-1/4 h-96 w-96 rounded-full bg-radial from-violet-500/12 via-fuchsia-500/5 to-transparent blur-3xl dark:from-violet-500/18 dark:via-fuchsia-400/8" />
        </>
      )}
    </div>
  )
}

export function ParticlesBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        className,
      )}
    >
      {PARTICLE_DOTS.map((dot, index) => (
        <motion.span
          key={index}
          style={{
            left: dot.x,
            top: dot.y,
            width: dot.size,
            height: dot.size,
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.2, 0.55, 0.2],
          }}
          transition={{
            duration: dot.duration,
            delay: dot.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full bg-primary/40 dark:bg-primary/50"
        />
      ))}
    </div>
  )
}
