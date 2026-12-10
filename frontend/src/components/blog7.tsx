import { RiArrowRightLine } from '@remixicon/react'
import { cn } from 'cn'
import { Link } from 'react-router-dom'

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'
import { ROUTES } from '@/routes/paths'

export interface BlogImage {
  src: string
  alt: string
  srcDark?: string
}

export interface BlogCardGridPost {
  id?: string
  title: string
  summary?: string
  href?: string
  image?: BlogImage
  category?: string
  date?: string
  readTime?: string
  author?: string
  avatar?: BlogImage
  cta?: string
}

export interface BlogCardGridProps {
  heading: string
  description?: string
  posts: BlogCardGridPost[]
  className?: string
}

export interface Blog7Props extends BlogCardGridProps {}
type Props = Partial<Blog7Props>

const defaultProps: Blog7Props = {
  heading: 'Insights & Career Notes',
  description:
    'Guides on skill-gap analysis, curriculum alignment, and post-course career progression.',
  posts: [
    {
      id: 'post-1',
      title: 'Closing resume skill gaps with ATS token matching',
      summary:
        'How parsing verified coursework against live backend and cloud role requirements helps trainees focus on high-impact skills.',
      href: ROUTES.public.features,
      image: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/blog-corporate/photo-2-16x9.jpg',
        alt: 'A training cohort reviewing technical skill benchmarks',
      },
      category: 'Helper AI',
      date: 'November 24, 2026',
      readTime: '6 min',
      author: 'Amitendu Roy',
      cta: 'Read article',
    },
    {
      id: 'post-2',
      title: 'Why 90-day outcome follow-ups beat completion metrics',
      summary:
        'Tracking post-graduation employment, role transitions, and consent-first check-ins gives training programs real accountability.',
      href: ROUTES.public.about,
      image: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/blog-corporate/photo-3-16x9.jpg',
        alt: 'An engineer analyzing career outcome reports on a desktop',
      },
      category: 'Outcomes',
      date: 'November 12, 2026',
      readTime: '8 min',
      author: 'Niharika Sen',
      cta: 'Read article',
    },
    {
      id: 'post-3',
      title: 'Aligning academy syllabi with cloud and DevOps hiring',
      summary:
        'How verified course providers use market skill demand signals to keep Kubernetes, Terraform, and API modules current.',
      href: ROUTES.public.courses,
      image: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/blog-corporate/photo-4-16x9.jpg',
        alt: 'Two instructors discussing curriculum updates by a window',
      },
      category: 'Providers',
      date: 'October 28, 2026',
      readTime: '5 min',
      author: 'Arvind Narayan',
      cta: 'Read article',
    },
  ],
}

const MAX_POSTS = 3

function PostLink({
  href = '#',
  className,
  tabIndex,
  'aria-hidden': ariaHidden,
  children,
}: {
  href?: string
  className?: string
  tabIndex?: number
  'aria-hidden'?: boolean
  children: React.ReactNode
}) {
  if (href.startsWith('/')) {
    return (
      <Link
        to={href}
        tabIndex={tabIndex}
        aria-hidden={ariaHidden}
        className={className}
      >
        {children}
      </Link>
    )
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      tabIndex={tabIndex}
      aria-hidden={ariaHidden}
      className={className}
    >
      {children}
    </a>
  )
}

function Blog7({
  heading = defaultProps.heading,
  description = defaultProps.description,
  posts = defaultProps.posts,
  className,
}: Props) {
  const visiblePosts = (posts ?? []).slice(0, MAX_POSTS)

  return (
    <section className={cn('py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-center gap-12">
          <header className="flex flex-col items-center gap-4 text-center">
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance md:text-4xl">
              {heading}
            </h2>
            {description ? (
              <p className="max-w-2xl text-lg font-medium text-pretty text-muted-foreground md:text-xl">
                {description}
              </p>
            ) : null}
          </header>
          <div className="grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visiblePosts.map((post) => (
              <Card
                key={post.id ?? post.title}
                className="grid grid-rows-[auto_auto_1fr_auto] overflow-hidden pt-0"
              >
                <PostLink
                  href={post.href}
                  tabIndex={-1}
                  aria-hidden={true}
                  className="block aspect-video w-full overflow-hidden bg-muted"
                >
                  <img
                    src={post.image?.src}
                    alt={post.image?.alt ?? post.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-opacity duration-300 hover:opacity-90"
                  />
                </PostLink>
                <CardHeader className="gap-3">
                  <h3 className="text-lg leading-snug font-semibold text-balance">
                    <PostLink
                      href={post.href}
                      className="underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                    >
                      {post.title}
                    </PostLink>
                  </h3>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="font-medium text-foreground">
                      {post.author}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-muted-foreground/40"
                    >
                      ·
                    </span>
                    <time className="text-muted-foreground tabular-nums">
                      {post.date}
                    </time>
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="line-clamp-2 text-sm leading-relaxed text-pretty text-muted-foreground">
                    {post.summary}
                  </p>
                </CardContent>
                <CardFooter>
                  <PostLink
                    href={post.href}
                    className="group/cue inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {post.cta ?? 'Read article'}
                    <RiArrowRightLine
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-colors group-hover/cue:text-foreground"
                    />
                  </PostLink>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export { Blog7 }
