import {
  RiBookOpenLine,
  RiBuildingLine,
  RiCheckLine,
  RiFeedbackLine,
  RiGraduationCapLine,
  RiStarFill,
  RiTimeLine,
} from '@remixicon/react'

import { CollapsibleSummarySection } from '@/components/shared/CollapsibleSummarySection'
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/shared/MotionPrimitives'
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  isFeedbackOwnedByRole,
  type FeedbackEntry,
  type ProviderCourseReviewItem,
} from '@/features/feedback/feedback-data'
import type { DashboardRoleKey } from '@/routes/navigation'

interface FeedbackSummaryCardsProps {
  roleKey: DashboardRoleKey
  items: FeedbackEntry[]
  authorName: string
  courseReviews?: ProviderCourseReviewItem[]
  totalProviderCourses?: number
}

export function FeedbackSummaryCards({
  roleKey,
  items,
  authorName,
  courseReviews = [],
  totalProviderCourses = 0,
}: FeedbackSummaryCardsProps) {
  if (roleKey === 'provider') {
    const avgCourseRating =
      courseReviews.length > 0
        ? courseReviews.reduce((sum, r) => sum + r.rating, 0) /
          courseReviews.length
        : 0
    const fiveStarCount = courseReviews.filter((r) => r.rating >= 4.8).length
    const reviewedCourseCount = new Set(courseReviews.map((r) => r.courseId))
      .size
    const myPlatformSubmissions = items.filter((i) =>
      isFeedbackOwnedByRole(i, 'provider', authorName),
    ).length

    return (
      <CollapsibleSummarySection
        storageKey="skilltrack-summary-provider-feedback"
        title="Course Reviews Summary"
        summary={`${courseReviews.length} course reviews · ${avgCourseRating.toFixed(1)}/5 avg · ${reviewedCourseCount}/${totalProviderCourses} courses reviewed`}
      >
        <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Your Course Reviews
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {courseReviews.length}
                </CardTitle>
                <CardAction>
                  <RiBookOpenLine className="size-4 text-primary" />
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Scoped to {authorName}
                </div>
                <div className="text-muted-foreground">
                  Student ratings on your courses only
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Average Rating
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {avgCourseRating.toFixed(1)}/5
                </CardTitle>
                <CardAction>
                  <RiStarFill className="size-4 text-amber-500" />
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  {fiveStarCount} top-rated reviews
                </div>
                <div className="text-muted-foreground">
                  Across enrolled learner comments
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Reviewed Courses
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {reviewedCourseCount}/{totalProviderCourses}
                </CardTitle>
                <CardAction>
                  <RiCheckLine className="size-4 text-primary" />
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Catalog review coverage
                </div>
                <div className="text-muted-foreground">
                  Includes active and closed courses
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Feedback to Admin
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {myPlatformSubmissions}
                </CardTitle>
                <CardAction>
                  <RiFeedbackLine className="size-4 text-muted-foreground" />
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Your private admin submissions
                </div>
                <div className="text-muted-foreground">
                  Switch tab to submit or view status
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>
        </StaggerGroup>
      </CollapsibleSummarySection>
    )
  }

  const studentCount = items.filter((i) => i.authorRole === 'student').length
  const providerCount = items.filter((i) => i.authorRole === 'provider').length
  const avgRating =
    items.length > 0
      ? items.reduce((sum, i) => sum + i.rating, 0) / items.length
      : 0
  const plannedOrResolvedCount = items.filter(
    (i) => i.status === 'Planned' || i.status === 'Resolved',
  ).length
  const needsReviewCount = items.filter(
    (i) => i.status === 'Submitted' || i.status === 'Under Review',
  ).length
  const myCount =
    roleKey === 'student'
      ? items.filter((i) => isFeedbackOwnedByRole(i, 'student', authorName))
          .length
      : 0

  return (
    <CollapsibleSummarySection
      storageKey={
        roleKey === 'admin'
          ? 'skilltrack-summary-admin-feedback'
          : 'skilltrack-summary-common-feedback'
      }
      title={roleKey === 'admin' ? 'Feedback Review Summary' : 'Feedback Summary'}
      summary={
        roleKey === 'admin'
          ? `${items.length} entries · ${needsReviewCount} needs review · ${avgRating.toFixed(1)} avg rating · ${plannedOrResolvedCount} planned/resolved`
          : `${items.length} entries · ${avgRating.toFixed(1)} avg rating · ${plannedOrResolvedCount} planned/resolved · ${myCount} yours`
      }
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Total Feedback
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {items.length}
              </CardTitle>
              <CardAction>
                <RiFeedbackLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {studentCount} from students · {providerCount} from providers
              </div>
              <div className="text-muted-foreground">
                Platform moderation queue
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Average Rating
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {avgRating.toFixed(1)}/5
              </CardTitle>
              <CardAction>
                <RiStarFill className="size-4 text-amber-500" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Combined platform satisfaction
              </div>
              <div className="text-muted-foreground">
                Based on {items.length} submitted reviews
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Planned &amp; Resolved
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {plannedOrResolvedCount}
              </CardTitle>
              <CardAction>
                <RiCheckLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Tracked &amp; addressed items
              </div>
              <div className="text-muted-foreground">
                Updated with admin status notes
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                {roleKey === 'admin' ? 'Needs Review' : 'Your Submissions'}
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {roleKey === 'admin' ? needsReviewCount : myCount}
              </CardTitle>
              <CardAction>
                {roleKey === 'admin' ? (
                  <RiTimeLine className="size-4 text-primary" />
                ) : (
                  <RiGraduationCapLine className="size-4 text-muted-foreground" />
                )}
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="flex items-center gap-1.5 font-medium">
                {roleKey === 'admin' ? (
                  <>
                    <RiBuildingLine className="size-3.5 text-muted-foreground" />
                    <span>Submitted or under review</span>
                  </>
                ) : (
                  <span>Submitted as {authorName}</span>
                )}
              </div>
              <div className="text-muted-foreground">
                {roleKey === 'admin'
                  ? 'Review status and post admin notes below'
                  : 'Reviewed by platform admins'}
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>
      </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
