import { useMemo, useRef, useState } from 'react'
import { RiCloseLine } from '@remixicon/react'
import { cn } from 'cn'
import {
  animate,
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion'

const CDN = 'https://cdn.shadcnblocks.com/shadcnblocks/block/lummi'

export interface SphereImage {
  title: string
  src: string
}

export interface Immersive1Props {
  heading: string
  description: string
  images: SphereImage[]
  tiles: number
  className?: string
}

type Props = Partial<Immersive1Props>

const defaultProps: Immersive1Props = {
  heading: 'Explore the cohort archive',
  description:
    'Snapshots from live engineering labs, demo days, and graduate cohorts wrapped around an interactive sphere. Drag to turn it and click any frame to open.',
  tiles: 64,
  images: [
    { title: 'Kubernetes Cluster Lab', src: `${CDN}/bw1.jpeg` },
    { title: 'Graduate Demo Day', src: `${CDN}/bw10.jpeg` },
    { title: 'System Design Sprint', src: `${CDN}/bw11.jpeg` },
    { title: 'Cloud Architecture Review', src: `${CDN}/bw12.jpeg` },
    { title: 'Evening Study Cohort', src: `${CDN}/bw13.jpeg` },
    { title: 'Backend Guild Meetup', src: `${CDN}/bw15.jpeg` },
    { title: 'Polytechnic Tech Summit', src: `${CDN}/bw16.jpeg` },
    { title: 'Mock Interview Panel', src: `${CDN}/bw19.jpeg` },
    { title: 'Observability Deep Dive', src: `${CDN}/bw20.jpeg` },
    { title: 'Mentor Office Hours', src: `${CDN}/bw3.jpeg` },
    { title: 'DevOps Automation Jam', src: `${CDN}/bw4.jpeg` },
    { title: 'Security Hardening Lab', src: `${CDN}/bw6.jpeg` },
    { title: 'Quarterly Alumni Summit', src: `${CDN}/bw8.jpeg` },
    { title: 'Bengaluru Campus Hackathon', src: `${CDN}/landscape1.jpeg` },
    { title: 'Pune Engineering Retreat', src: `${CDN}/landscape2.jpeg` },
    { title: 'Hyderabad Cloud Bootcamp', src: `${CDN}/landscape4.jpeg` },
    { title: 'Chennai Data Workshop', src: `${CDN}/landscape5.jpeg` },
    { title: 'Trainee Spotlight', src: `${CDN}/person1.jpeg` },
    { title: 'Lead Instructor Session', src: `${CDN}/person2.jpeg` },
    { title: 'Cohort Career Showcase', src: `${CDN}/person3.jpeg` },
    { title: 'Open Source Contribution Day', src: `${CDN}/random11.jpeg` },
  ],
}

function Immersive1({
  heading = defaultProps.heading,
  description = defaultProps.description,
  images = defaultProps.images,
  tiles = defaultProps.tiles,
  className,
}: Props) {
  const shouldReduceMotion = useReducedMotion()
  const rotateX = useMotionValue(-12)
  const rotateY = useMotionValue(0)
  const sphere = useTransform(
    [rotateX, rotateY],
    ([x, y]) => `rotateX(${x}deg) rotateY(${y}deg)`,
  )
  const dragging = useRef(false)
  const panned = useRef(false)
  const idleAt = useRef(0)
  const [open, setOpen] = useState<SphereImage | null>(null)

  const points = useMemo(() => {
    const golden = Math.PI * (3 - Math.sqrt(5))
    return Array.from({ length: tiles }, (_, index) => {
      const y = 1 - (index / (tiles - 1)) * 2
      const latitude = (Math.asin(y) * 180) / Math.PI
      const longitude = ((index * golden * 180) / Math.PI) % 360
      return { latitude, longitude, image: images[index % images.length] }
    })
  }, [tiles, images])

  useAnimationFrame((time, delta) => {
    if (shouldReduceMotion || dragging.current || open || time < idleAt.current) {
      return
    }
    rotateY.set(rotateY.get() + delta * 0.008)
  })

  return (
    <section className={cn('overflow-hidden py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-4">
            <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
              {heading}
            </h2>
            <p className="max-w-sm text-muted-foreground">{description}</p>
          </div>

          <motion.div
            onPointerDownCapture={() => {
              panned.current = false
            }}
            onPanStart={() => {
              dragging.current = true
              panned.current = true
              rotateX.stop()
              rotateY.stop()
            }}
            onPan={(_, info) => {
              rotateY.set(rotateY.get() + info.delta.x * 0.3)
              rotateX.set(
                Math.max(-60, Math.min(60, rotateX.get() - info.delta.y * 0.3)),
              )
            }}
            onPanEnd={(_, info) => {
              dragging.current = false
              idleAt.current = performance.now() + 2000
              animate(rotateY, rotateY.get(), {
                type: 'inertia',
                velocity: info.velocity.x * 0.3,
                power: 0.5,
              })
            }}
            className="relative mx-auto flex aspect-square w-full max-w-md cursor-grab touch-pan-y items-center justify-center select-none [--r:9rem] [perspective:1100px] active:cursor-grabbing md:max-w-lg md:[--r:13rem]"
          >
            <motion.div
              className="relative size-0 [transform-style:preserve-3d]"
              style={{ transform: sphere }}
            >
              {points.map((point, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    if (!panned.current) setOpen(point.image)
                  }}
                  aria-label={`Open ${point.image.title}`}
                  className="absolute -top-7 -left-6 h-14 w-12 overflow-hidden rounded-md bg-muted shadow-md transition-[filter] [backface-visibility:hidden] hover:brightness-110 md:-top-9 md:-left-7 md:h-18 md:w-14"
                  style={{
                    transform: `rotateY(${point.longitude}deg) rotateX(${point.latitude}deg) translateZ(var(--r))`,
                  }}
                >
                  <img
                    src={point.image.src}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={open.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setOpen(null)
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6 backdrop-blur-md"
          >
            <motion.figure
              initial={{ scale: 0.6, rotateY: -40, opacity: 0 }}
              animate={{ scale: 1, rotateY: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 20 }}
              onClick={(event) => event.stopPropagation()}
              className="relative flex max-h-full flex-col gap-3"
            >
              <img
                src={open.src}
                alt={open.title}
                className="aspect-4/5 max-h-[75svh] w-auto rounded-xl object-cover shadow-2xl"
              />
              <figcaption className="text-sm font-medium">
                {open.title}
              </figcaption>
              <button
                type="button"
                onClick={() => setOpen(null)}
                aria-label="Close"
                autoFocus
                className="absolute -top-3 -right-3 flex size-9 items-center justify-center rounded-full border bg-background shadow-md"
              >
                <RiCloseLine className="size-4" aria-hidden="true" />
              </button>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export { Immersive1 }
