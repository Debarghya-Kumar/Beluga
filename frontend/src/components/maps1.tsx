import { useEffect, useMemo, useState } from 'react'
import { RiArrowRightLine } from '@remixicon/react'
import { cn } from 'cn'
import DottedMap from 'dotted-map'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'

import { ROUTES } from '@/routes/paths'

export interface MapCity {
  name: string
  detail: string
  lat: number
  lng: number
}

export interface Maps1Props {
  heading: string
  description: string
  primaryLabel: string
  primaryHref: string
  cities: MapCity[]
  className?: string
}

type Props = Partial<Maps1Props>

const DEFAULT_CITIES: MapCity[] = [
  {
    name: 'Bengaluru',
    detail: 'Apex Cloud Academy · Cloud & SRE Hub',
    lat: 12.97,
    lng: 77.59,
  },
  {
    name: 'Pune',
    detail: 'CraftCode Labs · Backend & React',
    lat: 18.52,
    lng: 73.85,
  },
  {
    name: 'New Delhi',
    detail: 'National Skill Cloud Institute',
    lat: 28.61,
    lng: 77.21,
  },
  {
    name: 'Hyderabad',
    detail: 'SecOps Guild · AppSec & Containers',
    lat: 17.38,
    lng: 78.48,
  },
  {
    name: 'Chennai',
    detail: 'DataForge Public Polytechnic',
    lat: 13.08,
    lng: 80.27,
  },
  {
    name: 'Singapore',
    detail: 'APAC Alumni Placement Hub',
    lat: 1.35,
    lng: 103.82,
  },
  {
    name: 'London',
    detail: 'UK Remote Engineering Placements',
    lat: 51.51,
    lng: -0.13,
  },
  {
    name: 'Berlin',
    detail: 'EU Cloud & DevOps Alumni',
    lat: 52.52,
    lng: 13.4,
  },
  {
    name: 'Toronto',
    detail: 'North America Graduate Cohort',
    lat: 43.65,
    lng: -79.38,
  },
  {
    name: 'Sydney',
    detail: 'Oceania Remote Outcomes',
    lat: -33.87,
    lng: 151.21,
  },
]

const defaultProps: Maps1Props = {
  heading: 'Accredited training hubs and alumni outcomes worldwide.',
  description:
    'Beluga connects private academies, public polytechnics, and remote engineering alumni across major technology hubs—tracking skills and career growth in one place.',
  primaryLabel: 'Explore verified providers',
  primaryHref: `${ROUTES.public.courses}#providers`,
  cities: DEFAULT_CITIES,
}

const map = new DottedMap({ height: 60, grid: 'diagonal' })
const points = map.getPoints()
const width = Math.max(...points.map((p) => p.x)) + 1
const height = Math.max(...points.map((p) => p.y)) + 1

function Maps1({
  heading = defaultProps.heading,
  description = defaultProps.description,
  primaryLabel = defaultProps.primaryLabel,
  primaryHref = defaultProps.primaryHref,
  cities = defaultProps.cities,
  className,
}: Props) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)

  const pins = useMemo(
    () =>
      cities.map((c) => {
        const pin = map.getPin({
          lat: c.lat,
          lng: c.lng,
        })
        return {
          ...c,
          x: pin?.x ?? 0,
          y: pin?.y ?? 0,
        }
      }),
    [cities],
  )

  useEffect(() => {
    if (reduce || cities.length === 0) return
    const id = window.setInterval(
      () => setActive((a) => (a + 1) % cities.length),
      2600,
    )
    return () => window.clearInterval(id)
  }, [reduce, cities.length])

  const current = pins[active]

  return (
    <section className={cn('overflow-hidden py-16 md:py-24', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-12 md:gap-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="flex flex-col gap-6 lg:col-span-7">
              <motion.h2
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="text-4xl leading-[1] font-semibold tracking-tighter text-balance text-foreground md:text-5xl"
              >
                {heading}
              </motion.h2>
            </div>
            <div className="flex flex-col gap-6 lg:col-span-5 lg:pb-2">
              <p className="text-lg text-muted-foreground">{description}</p>
              {primaryHref.startsWith('/') ? (
                <Link
                  to={primaryHref}
                  className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {primaryLabel}
                  <RiArrowRightLine className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <a
                  href={primaryHref}
                  className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {primaryLabel}
                  <RiArrowRightLine className="size-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="relative">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={`World map with Beluga training and alumni hubs in ${cities.map((c) => c.name).join(', ')}`}
              className="h-auto w-full overflow-visible"
            >
              {points.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={0.28}
                  className="fill-foreground/20"
                />
              ))}
              {pins.map((p, i) => {
                const isActive = i === active
                return (
                  <g
                    key={p.name}
                    className="cursor-pointer"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => setActive(i)}
                  >
                    <circle cx={p.x} cy={p.y} r={2.4} fill="transparent" />
                    {!reduce && (
                      <motion.circle
                        cx={p.x}
                        cy={p.y}
                        className="fill-orange-500"
                        initial={{ r: 0.7, opacity: 0 }}
                        animate={{ r: [0.7, 3.15], opacity: [0, 0.45, 0] }}
                        transition={{
                          duration: 2.4,
                          times: [0, 0.15, 1],
                          repeat: Infinity,
                          ease: 'easeOut',
                          delay: (i % 5) * 0.48,
                        }}
                      />
                    )}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 0.95 : 0.7}
                      className={cn(
                        'transition-all duration-300',
                        isActive ? 'fill-orange-500' : 'fill-foreground',
                      )}
                    />
                  </g>
                )
              })}
            </svg>

            <AnimatePresence mode="wait">
              {current && (
                <motion.div
                  key={current.name}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    left: `${(current.x / width) * 100}%`,
                    top: `${(current.y / height) * 100}%`,
                  }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-[calc(100%+14px)]"
                >
                  <div className="flex flex-col rounded-xl border border-border bg-background px-3 py-2 whitespace-nowrap shadow-sm">
                    <span className="text-sm font-semibold text-foreground">
                      {current.name}
                    </span>
                    <span className="hidden text-xs text-muted-foreground sm:block">
                      {current.detail}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

export { Maps1 }
