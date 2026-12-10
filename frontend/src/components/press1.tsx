import { useCallback, useEffect, useRef, useState } from 'react'
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
} from '@remixicon/react'
import { cn } from 'cn'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/routes/paths'

const BC =
  'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/blog-corporate'

export interface Press1Item {
  outlet: string
  kind: string
  headline: string
  date: string
  href: string
  image: string
}

export interface Press1Props {
  heading: string
  description: string
  previousLabel: string
  nextLabel: string
  items: Press1Item[]
  className?: string
}

type Props = Partial<Press1Props>

const defaultProps: Press1Props = {
  heading: 'Beluga in the news',
  description:
    'Features, interviews, and coverage on how Beluga tracks trainee outcomes, closes IT skill gaps, and aligns syllabi with hiring demand.',
  previousLabel: 'Previous',
  nextLabel: 'Next',
  items: [
    {
      outlet: 'TechEd Chronicle',
      kind: 'Feature',
      headline:
        'How outcome-first platforms are replacing static course completion certificates',
      date: 'Oct 2026',
      href: ROUTES.public.features,
      image: `${BC}/photo-2-3x4.jpg`,
    },
    {
      outlet: 'Engineering Careers Weekly',
      kind: 'Interview',
      headline:
        'Inside Beluga’s 90-day follow-up loop for tracking real post-course placements',
      date: 'Sep 2026',
      href: ROUTES.public.about,
      image: `${BC}/photo-4-3x4.jpg`,
    },
    {
      outlet: 'Cloud & DevOps Digest',
      kind: 'Review',
      headline:
        'We tested Beluga Helper AI’s resume token matching against live backend roles',
      date: 'Aug 2026',
      href: ROUTES.public.features,
      image: `${BC}/photo-10-3x4.jpg`,
    },
    {
      outlet: 'SkillGrid India',
      kind: 'Feature',
      headline:
        'Why accredited academies and public polytechnics are aligning syllabi to demand',
      date: 'Jul 2026',
      href: `${ROUTES.public.courses}#providers`,
      image: `${BC}/photo-6-3x4.jpg`,
    },
    {
      outlet: 'Future of Work Review',
      kind: 'Profile',
      headline:
        'Consent-first career tracking: giving trainees ownership of their employment data',
      date: 'Jun 2026',
      href: ROUTES.public.about,
      image: `${BC}/photo-8-3x4.jpg`,
    },
    {
      outlet: 'Developer Pathways',
      kind: 'News',
      headline:
        'Beluga expands open catalog with verified tracks across cloud, AI, and AppSec',
      date: 'May 2026',
      href: ROUTES.public.courses,
      image: `${BC}/photo-9-3x4.jpg`,
    },
  ],
}

function PressCardLink({
  href,
  className,
  children,
}: {
  href: string
  className: string
  children: React.ReactNode
}) {
  if (href.startsWith('/')) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  )
}

function Press1(props: Props) {
  const { heading, description, previousLabel, nextLabel, items, className } = {
    ...defaultProps,
    ...props,
  }
  const track = useRef<HTMLUListElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    setCanPrev(el.scrollLeft > 4)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el) return
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  const scrollBy = (direction: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('li')
    const step = card
      ? card.getBoundingClientRect().width + 24
      : el.clientWidth
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    el.scrollBy({
      left: step * direction,
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  return (
    <section
      className={cn('overflow-hidden bg-muted/30 py-24 md:py-32', className)}
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">
              {heading}
            </h2>
            <p className="mt-4 text-base text-pretty text-muted-foreground md:text-lg">
              {description}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="rounded-full"
              onClick={() => scrollBy(-1)}
              disabled={!canPrev}
              aria-label={previousLabel}
            >
              <RiArrowLeftLine aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="rounded-full"
              onClick={() => scrollBy(1)}
              disabled={!canNext}
              aria-label={nextLabel}
            >
              <RiArrowRightLine aria-hidden="true" />
            </Button>
          </div>
        </div>

        <ul
          ref={track}
          className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-6 overflow-x-auto px-4 pt-1 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => (
            <li
              key={item.headline}
              className="w-[78%] shrink-0 snap-start sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] xl:w-[calc(25%-18px)]"
            >
              <PressCardLink
                href={item.href}
                className="group/press flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_30px_-16px_rgba(0,0,0,0.12)] transition-colors hover:border-foreground/15"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover transition-opacity duration-300 group-hover/press:opacity-90"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium shadow-sm backdrop-blur">
                    {item.kind}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-3 pt-4 pb-3">
                  <div className="flex items-center justify-between gap-3 border-b pb-3 text-xs">
                    <span className="font-sans text-base font-semibold tracking-tight">
                      {item.outlet}
                    </span>
                    <time className="shrink-0 text-muted-foreground tabular-nums">
                      {item.date}
                    </time>
                  </div>
                  <h3 className="mt-3 flex items-start justify-between gap-3 text-base leading-snug font-medium text-pretty">
                    <span className="underline-offset-4 group-hover/press:underline">
                      {item.headline}
                    </span>
                    <RiArrowRightUpLine
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover/press:text-foreground"
                    />
                  </h3>
                </div>
              </PressCardLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export { Press1 }
