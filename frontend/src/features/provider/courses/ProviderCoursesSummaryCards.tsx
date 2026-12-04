import {
  RiBookOpenLine,
  RiFilmLine,
  RiStarFill,
  RiUserFollowLine,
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
import type { ProviderCourse } from '@/types/provider'

interface ProviderCoursesSummaryCardsProps {
  courses: ProviderCourse[]
}

export function ProviderCoursesSummaryCards({
  courses,
}: ProviderCoursesSummaryCardsProps) {
  const availableCount = courses.filter((c) => c.status === 'AVAILABLE').length
  const discontinuedCount = courses.filter(
    (c) => c.status === 'DISCONTINUED',
  ).length

  const ratedCourses = courses.filter((c) => c.avgRating > 0)
  const avgRating =
    ratedCourses.length > 0
      ? ratedCourses.reduce((sum, c) => sum + c.avgRating, 0) /
        ratedCourses.length
      : 0

  const enlistedStudentsCount = courses.reduce(
    (sum, course) =>
      sum + course.students.filter((s) => s.status === 'ENLISTED').length,
    0,
  )
  const kickedStudentsCount = courses.reduce(
    (sum, course) =>
      sum + course.students.filter((s) => s.status === 'KICKED').length,
    0,
  )

  const totalVideos = courses.reduce((sum, c) => sum + c.videos.length, 0)
  const totalMaterials = courses.reduce((sum, c) => sum + c.materials.length, 0)

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-provider-courses"
      title="Courses Summary"
      summary={`${courses.length} courses (${availableCount} live) · ${avgRating > 0 ? avgRating.toFixed(1) : '0.0'} rating · ${enlistedStudentsCount} enlisted`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Total Courses
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {courses.length}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <RiBookOpenLine className="size-3.5 text-primary" />
                {availableCount} live
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {discontinuedCount} discontinued{' '}
              {discontinuedCount === 1 ? 'course' : 'courses'}
            </div>
            <div className="text-muted-foreground">
              Records stay preserved for learners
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
            <CardTitle className="flex items-center gap-2 text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              <RiStarFill className="size-5 text-amber-500" />
              {avgRating > 0 ? avgRating.toFixed(1) : '0.0'}
            </CardTitle>
            <CardAction>
              <span className="text-xs font-medium text-muted-foreground">
                out of 5.0
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              Across {ratedCourses.length} rated{' '}
              {ratedCourses.length === 1 ? 'course' : 'courses'}
            </div>
            <div className="text-muted-foreground">
              Shown beside each course listing
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Enlisted Students
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {enlistedStudentsCount}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <RiUserFollowLine className="size-3.5 text-primary" />
                Active
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {kickedStudentsCount} removed with logged reason
            </div>
            <div className="text-muted-foreground">
              Inspect profiles & comments per course
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Media & PDFs
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {totalVideos + totalMaterials}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <RiFilmLine className="size-3.5 text-primary" />
                {totalVideos} MP4
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {totalMaterials} study PDF{' '}
              {totalMaterials === 1 ? 'guide' : 'guides'}
            </div>
            <div className="text-muted-foreground">
              Ordered lessons (&lt; 200 MB each)
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>
    </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
