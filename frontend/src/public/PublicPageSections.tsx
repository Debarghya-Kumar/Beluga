import { RiArrowRightLine, RiStarFill } from '@remixicon/react'
import { cn } from 'cn'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { ROUTES } from '@/routes/paths'

interface PublicSectionHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  align?: 'center' | 'left'
  className?: string
}

export function PublicSectionHeader({
  eyebrow,
  title,
  description,
  align = 'center',
  className,
}: PublicSectionHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl',
        className,
      )}
    >
      {eyebrow ? (
        <span className="text-xs font-semibold tracking-wider text-primary uppercase">
          {eyebrow}
        </span>
      ) : null}
      <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      {description ? (
        <p className="text-balance text-muted-foreground sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  )
}

export function PublicStarRow({
  rating,
  className,
}: {
  rating: number
  className?: string
}) {
  const filledCount = Math.round(rating)
  return (
    <div
      className={cn('inline-flex items-center gap-1', className)}
      aria-label={`Rated ${rating.toFixed(1)} out of 5`}
    >
      {[0, 1, 2, 3, 4].map((index) => (
        <RiStarFill
          key={index}
          aria-hidden="true"
          className={cn(
            'size-4',
            index < filledCount
              ? 'fill-yellow-400 text-yellow-400'
              : 'fill-muted text-muted',
          )}
        />
      ))}
    </div>
  )
}

interface PublicCtaBannerProps {
  title: string
  description: string
  primaryLabel?: string
  primaryTo?: string
  secondaryLabel?: string
  secondaryTo?: string
}

export function PublicCtaBanner({
  title,
  description,
  primaryLabel = 'Get Started Free',
  primaryTo = ROUTES.public.register,
  secondaryLabel = 'Browse Courses',
  secondaryTo = ROUTES.public.courses,
}: PublicCtaBannerProps) {
  return (
    <section className="py-16 sm:py-20">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border bg-muted/40 p-8 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {title}
            </h2>
            <p className="text-muted-foreground">{description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={primaryTo}
              className={cn(buttonVariants({ size: 'lg' }), 'h-11 px-6')}
            >
              <span>{primaryLabel}</span>
              <RiArrowRightLine className="size-4" aria-hidden="true" />
            </Link>
            <Link
              to={secondaryTo}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'h-11 px-6',
              )}
            >
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
