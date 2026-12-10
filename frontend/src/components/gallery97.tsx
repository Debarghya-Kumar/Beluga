import { useState } from 'react'
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
} from '@remixicon/react'
import { cn } from 'cn'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import type { CarouselApi } from '@/components/ui/carousel'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel'
import { ROUTES } from '@/routes/paths'

export interface GalleryItem {
  id: string
  title: string
  summary: string
  url: string
  image: string
}

export interface Gallery97Props {
  heading?: string
  demoUrl?: string
  ctaLabel?: string
  items?: GalleryItem[]
  className?: string
}

const DEFAULT_ITEMS: GalleryItem[] = [
  {
    id: 'beluga-ai-gap',
    title: 'Helper AI Skill-Gap Diagnostics',
    summary:
      'Parse uploaded resumes into verified skill tokens and compare readiness against target IT career roles in seconds.',
    url: ROUTES.public.features,
    image:
      'https://cdn.shadcnblocks.com/shadcnblocks/block/brutalist-architecture/photo-1551250928-243dc937c49d.jpg',
  },
  {
    id: 'beluga-cloud-track',
    title: 'Cloud & Kubernetes Tracks',
    summary:
      'Hands-on infrastructure, CI/CD automation, and production cluster labs taught by vetted academies and polytechnics.',
    url: ROUTES.public.courses,
    image:
      'https://cdn.shadcnblocks.com/shadcnblocks/block/brutalist-architecture/photo-1548324215-9133768e4094.jpg',
  },
  {
    id: 'beluga-followups',
    title: 'Quarterly Outcome Follow-Ups',
    summary:
      'Consent-first 90-day check-ins capture post-course employment transitions, roles, and long-term salary progression.',
    url: ROUTES.public.features,
    image:
      'https://cdn.shadcnblocks.com/shadcnblocks/block/brutalist-architecture/photo-1550070881-a5d71eda5800.jpg',
  },
  {
    id: 'beluga-provider-network',
    title: 'Accredited Provider Network',
    summary:
      'Private academies and government institutes undergo verification before publishing skill-tagged programs to learners.',
    url: `${ROUTES.public.courses}#providers`,
    image:
      'https://cdn.shadcnblocks.com/shadcnblocks/block/brutalist-architecture/photo-1536735561749-fc87494598cb.jpg',
  },
  {
    id: 'beluga-role-benchmarks',
    title: 'Industry Career Role Benchmarks',
    summary:
      'Explore Engineering, Cloud & DevOps, Data & AI, and Security skill matrices with transparent compensation bands.',
    url: `${ROUTES.public.courses}#roles`,
    image:
      'https://cdn.shadcnblocks.com/shadcnblocks/block/brutalist-architecture/photo-1551250928-e4a05afaed1e.jpg',
  },
]

function GalleryCardLink({
  url,
  className,
  children,
}: {
  url: string
  className: string
  children: React.ReactNode
}) {
  if (url.startsWith('/')) {
    return (
      <Link to={url} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <a href={url} className={className}>
      {children}
    </a>
  )
}

function Gallery97({
  heading = 'Explore the Beluga Ecosystem',
  demoUrl = ROUTES.public.courses,
  ctaLabel = 'Browse all programs',
  items = DEFAULT_ITEMS,
  className,
}: Gallery97Props) {
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()

  return (
    <section className={cn('py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between md:mb-14 md:flex-row md:items-end lg:mb-16">
          <div>
            <h2 className="mb-3 text-3xl font-semibold md:mb-4 md:text-4xl lg:mb-6">
              {heading}
            </h2>
            <GalleryCardLink
              url={demoUrl}
              className="group flex items-center gap-1 text-sm font-medium md:text-base lg:text-lg"
            >
              {ctaLabel}
              <RiArrowRightUpLine
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </GalleryCardLink>
          </div>
          <div className="mt-8 flex shrink-0 items-center justify-start gap-2">
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Previous slide"
              onClick={() => carouselApi?.scrollPrev()}
            >
              <RiArrowLeftLine aria-hidden="true" className="size-5" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Next slide"
              onClick={() => carouselApi?.scrollNext()}
            >
              <RiArrowRightLine aria-hidden="true" className="size-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl overflow-hidden px-4 sm:px-6">
        <Carousel
          setApi={setCarouselApi}
          opts={{
            loop: true,
            breakpoints: {
              '(max-width: 768px)': {
                dragFree: true,
              },
            },
          }}
          className="relative w-full max-w-full"
        >
          <CarouselContent className="hide-scrollbar -ml-6">
            {items.map((item) => (
              <CarouselItem key={item.id} className="pl-6 md:basis-1/2 lg:basis-1/3">
                <GalleryCardLink
                  url={item.url}
                  className="group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex aspect-3/2 overflow-clip rounded-xl bg-muted">
                      <div className="flex-1">
                        <div className="relative h-full w-full origin-bottom transition duration-300 group-hover:scale-105">
                          <img
                            src={item.image}
                            alt={item.title}
                            loading="lazy"
                            className="h-full w-full object-cover object-center"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mb-2 line-clamp-3 pt-4 text-lg font-medium break-words md:mb-3 md:pt-4 md:text-xl lg:pt-4 lg:text-2xl">
                    {item.title}
                  </div>
                  <div className="mb-8 line-clamp-2 text-sm text-muted-foreground md:mb-12 md:text-base lg:mb-9">
                    {item.summary}
                  </div>
                  <div className="flex items-center text-sm font-medium">
                    Read more{' '}
                    <RiArrowRightLine
                      aria-hidden="true"
                      className="ml-2 size-5 transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </GalleryCardLink>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  )
}

export { Gallery97 }
