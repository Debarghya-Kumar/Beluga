import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiArrowRightUpLine,
  RiBookOpenLine,
  RiChat3Line,
  RiSearchLine,
  RiStarFill,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { ProviderCourseReviewItem } from '@/features/feedback/feedback-data'
import { COURSE_STATUS_LABELS } from '@/features/provider/courses/provider-courses-data'
import { getInitials } from '@/lib/utils'
import { ROUTES } from '@/routes/route-registry'
import type { ProviderCourse } from '@/types/provider'

type ReviewSortOption = 'recent' | 'highest' | 'lowest'

const REVIEW_SORT_LABELS: Record<ReviewSortOption, string> = {
  recent: 'Most Recent',
  highest: 'Highest Rated',
  lowest: 'Lowest Rated',
}

interface ProviderCourseReviewsSectionProps {
  courses: ProviderCourse[]
  reviews: ProviderCourseReviewItem[]
  onSaveReply: (reviewId: string, replyText: string) => void
}

export function ProviderCourseReviewsSection({
  courses,
  reviews,
  onSaveReply,
}: ProviderCourseReviewsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [courseFilter, setCourseFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<ReviewSortOption>('recent')
  const [replyingId, setReplyingId] = useState<string | null>(null)
  const [replyDraft, setReplyDraft] = useState('')

  const courseLabelMap = useMemo(() => {
    const map: Record<string, string> = { all: 'All My Courses' }
    for (const course of courses) {
      map[course.id] = course.name
    }
    return map
  }, [courses])

  const visibleReviews = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const filtered = reviews.filter((item) => {
      if (courseFilter !== 'all' && item.courseId !== courseFilter) {
        return false
      }
      if (!query) return true
      return (
        item.courseName.toLowerCase().includes(query) ||
        item.studentName.toLowerCase().includes(query) ||
        item.comment.toLowerCase().includes(query)
      )
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'highest') return b.rating - a.rating
      if (sortBy === 'lowest') return a.rating - b.rating
      return b.enrolledAt.localeCompare(a.enrolledAt)
    })
  }, [courseFilter, reviews, searchQuery, sortBy])

  const startReply = (item: ProviderCourseReviewItem) => {
    setReplyingId(item.id)
    setReplyDraft(item.providerReply ?? '')
  }

  const commitReply = (reviewId: string) => {
    onSaveReply(reviewId, replyDraft.trim())
    setReplyingId(null)
    setReplyDraft('')
  }

  const needsReplyCount = useMemo(
    () => reviews.filter((item) => !item.providerReply?.trim()).length,
    [reviews],
  )

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Your Courses Reviews</CardTitle>
              <Badge variant="secondary" className="tabular-nums">
                {visibleReviews.length} shown
              </Badge>
            </div>
            <CardDescription className="mt-1">
              Student ratings and replies across your {courses.length} catalog
              courses
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="tabular-nums">
              Total {reviews.length}
            </Badge>
            <Badge
              variant={needsReplyCount > 0 ? 'secondary' : 'outline'}
              className="tabular-nums"
            >
              Needs Reply {needsReplyCount}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_220px_150px]">
          <div className="relative">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search student, course, or comment..."
              aria-label="Search course reviews"
              className="pl-8"
            />
          </div>

          <Select
            value={courseFilter}
            onValueChange={(value) => {
              if (value) setCourseFilter(value)
            }}
          >
            <SelectTrigger aria-label="Filter by course" className="w-full">
              <SelectValue>
                {(value: string | null) =>
                  courseLabelMap[value ?? 'all'] ?? 'All My Courses'
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All My Courses</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(value) => {
              if (value) setSortBy(value as ReviewSortOption)
            }}
          >
            <SelectTrigger aria-label="Sort course reviews" className="w-full">
              <SelectValue>
                {(value: string | null) =>
                  REVIEW_SORT_LABELS[(value as ReviewSortOption) ?? 'recent'] ??
                  REVIEW_SORT_LABELS.recent
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Most Recent</SelectItem>
              <SelectItem value="highest">Highest Rated</SelectItem>
              <SelectItem value="lowest">Lowest Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {visibleReviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">No course reviews matched</p>
            <p className="text-xs text-muted-foreground">
              Try selecting a different course or clearing your search filter.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {visibleReviews.map((review) => {
              const isReplying = replyingId === review.id

              return (
                <InteractiveCardFrame
                  key={review.id}
                  className="flex flex-col gap-3 rounded-lg border bg-card p-3.5 text-card-foreground"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar className="size-8 shrink-0">
                        <AvatarFallback className="text-xs">
                          {getInitials(review.studentName, 'ST')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-xs font-semibold text-foreground">
                            {review.studentName}
                          </span>
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px]"
                          >
                            {review.studentId}
                          </Badge>
                          <Badge
                            variant={
                              review.studentStatus === 'KICKED'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className="text-[10px]"
                          >
                            {review.progressPercent}% progress
                          </Badge>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {review.studentRole} · Enrolled {review.enrolledAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-0.5 text-xs font-semibold tabular-nums">
                        <RiStarFill className="size-3.5 text-amber-500" />
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <RiBookOpenLine className="size-3.5 shrink-0 text-primary" />
                    <span className="font-medium text-foreground">
                      {review.courseName}
                    </span>
                    <Badge
                      variant={
                        review.courseStatus === 'DISCONTINUED'
                          ? 'destructive'
                          : 'outline'
                      }
                      className="h-4.5 px-1.5 text-[10px]"
                    >
                      {COURSE_STATUS_LABELS[review.courseStatus]}
                    </Badge>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    &quot;{review.comment}&quot;
                  </p>

                  {review.providerReply && !isReplying ? (
                    <div className="rounded-md border bg-muted/30 px-3 py-2 text-xs">
                      <span className="font-semibold text-foreground">
                        Your reply:{' '}
                      </span>
                      <span className="text-muted-foreground">
                        {review.providerReply}
                      </span>
                    </div>
                  ) : null}

                  {isReplying ? (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault()
                        commitReply(review.id)
                      }}
                      className="flex flex-col gap-2 rounded-md border bg-muted/20 p-2.5"
                    >
                      <Textarea
                        rows={2}
                        value={replyDraft}
                        onChange={(event) => setReplyDraft(event.target.value)}
                        placeholder="Write an instructor/provider reply to this student review..."
                        aria-label="Provider reply"
                        className="min-h-14 text-xs"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => setReplyingId(null)}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" size="xs">
                          Save Reply
                        </Button>
                      </div>
                    </form>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => startReply(review)}
                    >
                      <RiChat3Line className="size-3.5" />
                      <span>
                        {review.providerReply ? 'Edit Reply' : 'Reply'}
                      </span>
                    </Button>

                    <Link
                      to={`${ROUTES.provider.courses}?course=${review.courseId}`}
                      className={buttonVariants({
                        variant: 'ghost',
                        size: 'xs',
                      })}
                    >
                      Inspect Course
                      <RiArrowRightUpLine />
                    </Link>
                  </div>
                </InteractiveCardFrame>
              )
            })}
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  )
}
