import { RiStarFill } from '@remixicon/react'
import { cn } from 'cn'
import { Link } from 'react-router-dom'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { getInitials } from '@/lib/utils'

export interface HeroReviewAvatar {
  src: string
  alt: string
  fallback?: string
}

export interface HeroReviews {
  count: number
  rating: number
  avatars: HeroReviewAvatar[]
}

export interface HeroButton {
  text: string
  url: string
  icon?: React.ReactNode
}

export interface HeroButtons {
  primary?: HeroButton
  secondary?: HeroButton
}

export interface HeroSocialProofProps {
  heading: string
  description: string
  buttons?: HeroButtons
  reviews?: HeroReviews
  className?: string
}

export interface Hero7Props extends HeroSocialProofProps {}
type Props = Partial<Hero7Props>

const defaultProps: Hero7Props = {
  heading: 'Track trainee outcomes and accelerate real IT careers.',
  description:
    'Beluga connects trainees, verified course providers, and outcome tracking with AI resume skill-gap analysis and automated quarterly follow-ups.',
  buttons: {
    primary: { text: 'Get Started', url: '/register' },
    secondary: { text: 'Browse Courses', url: '/courses' },
  },
  reviews: {
    count: 240,
    rating: 4.9,
    avatars: [
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp',
        alt: 'Amitendu Roy',
        fallback: 'AR',
      },
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar2.webp',
        alt: 'Riya Kulkarni',
        fallback: 'RK',
      },
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar3.webp',
        alt: 'Arvind Narayan',
        fallback: 'AN',
      },
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar4.webp',
        alt: 'Sneha Iyer',
        fallback: 'SI',
      },
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar5.webp',
        alt: 'Vikramjit Bose',
        fallback: 'VB',
      },
    ],
  },
}

function Hero7(props: Props) {
  const { heading, description, buttons, reviews, className } = {
    ...defaultProps,
    ...props,
  }

  return (
    <section className={cn('py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 text-center sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          <h1 className="mx-auto max-w-3xl text-3xl font-semibold lg:text-6xl">
            {heading}
          </h1>
          <p className="mx-auto max-w-4xl text-balance text-muted-foreground lg:text-lg">
            {description}
          </p>
        </div>
        {buttons?.primary && (
          <Button
            nativeButton={false}
            render={
              buttons.primary.url.startsWith('/') ? (
                <Link to={buttons.primary.url} />
              ) : (
                <a href={buttons.primary.url} />
              )
            }
            size="lg"
            className="mt-10 h-12 px-8 text-base"
          >
            {buttons.primary.icon}
            {buttons.primary.text}
          </Button>
        )}
        <div className="mx-auto mt-10 flex w-fit flex-col items-center gap-3 sm:flex-row sm:gap-2">
          <span className="inline-flex items-center -space-x-3">
            {(reviews?.avatars ?? []).map((avatar, index) => (
              <Avatar key={index} className="size-12 border bg-muted">
                <AvatarImage src={avatar.src} alt={avatar.alt} />
                <AvatarFallback className="text-xs font-medium">
                  {avatar.fallback ?? getInitials(avatar.alt, 'BL')}
                </AvatarFallback>
              </Avatar>
            ))}
          </span>
          <div>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, index) => (
                <RiStarFill
                  key={index}
                  aria-hidden="true"
                  className="size-5 fill-yellow-400 text-yellow-400"
                />
              ))}
              <span className="mr-1 font-semibold">
                {reviews?.rating?.toFixed(1)}
              </span>
            </div>
            <p className="text-left font-medium text-muted-foreground">
              from {reviews?.count}+ reviews
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export { Hero7 }
