import {
  RiBookOpenLine,
  RiBriefcaseLine,
  RiGroupLine,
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
import {
  findTopUncoveredSkillDemand,
  type ProviderEvaluatedRole,
} from '@/features/provider/roles/provider-roles-data'
import type { ProviderCourse, Trainer } from '@/types/provider'

interface ProviderDashboardSummaryCardsProps {
  courses: ProviderCourse[]
  trainers: Trainer[]
  evaluatedRoles: ProviderEvaluatedRole[]
}

export function ProviderDashboardSummaryCards({
  courses,
  trainers,
  evaluatedRoles,
}: ProviderDashboardSummaryCardsProps) {
  const availableCourses = courses.filter((c) => c.status === 'AVAILABLE')
  const discontinuedCount = courses.filter(
    (c) => c.status === 'DISCONTINUED',
  ).length

  const ratedCourses = courses.filter((c) => c.avgRating > 0)
  const avgCourseRating =
    ratedCourses.length > 0
      ? ratedCourses.reduce((sum, c) => sum + c.avgRating, 0) /
        ratedCourses.length
      : 0

  const enlistedCount = courses.reduce(
    (sum, course) =>
      sum + course.students.filter((s) => s.status === 'ENLISTED').length,
    0,
  )
  const kickedCount = courses.reduce(
    (sum, course) =>
      sum + course.students.filter((s) => s.status === 'KICKED').length,
    0,
  )

  const ratedTrainers = trainers.filter((t) => t.avgRating > 0)
  const avgTrainerRating =
    ratedTrainers.length > 0
      ? ratedTrainers.reduce((sum, t) => sum + t.avgRating, 0) /
        ratedTrainers.length
      : 0

  const coveredCourseIds = new Set(trainers.flatMap((t) => t.courseIds))
  const coveredAvailableCount = availableCourses.filter((course) =>
    coveredCourseIds.has(course.id),
  ).length

  const avgRoleCoverage =
    evaluatedRoles.length > 0
      ? Math.round(
          evaluatedRoles.reduce((sum, r) => sum + r.coveragePercent, 0) /
            evaluatedRoles.length,
        )
      : 0
  const topGapSkill = findTopUncoveredSkillDemand(evaluatedRoles)

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-provider-dashboard"
      title="Dashboard Summary"
      summary={`${availableCourses.length}/${courses.length} courses · ${enlistedCount} students · ${trainers.length} trainers · ${avgRoleCoverage}% role coverage`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Courses Catalog
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {availableCourses.length}/{courses.length}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <RiStarFill className="size-3.5 text-amber-500" />
                {avgCourseRating > 0 ? avgCourseRating.toFixed(1) : '0.0'}
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {availableCourses.length} available, {discontinuedCount}{' '}
              discontinued
            </div>
            <div className="text-muted-foreground">
              Manage curriculum, PDFs, and MP4s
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
              {enlistedCount}
            </CardTitle>
            <CardAction>
              <RiUserFollowLine className="size-4 text-primary" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {kickedCount} removed with logged reason
            </div>
            <div className="text-muted-foreground">
              Active enrollments across courses
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Trainers Roster
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {trainers.length}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <RiGroupLine className="size-3.5 text-primary" />
                {avgTrainerRating > 0 ? avgTrainerRating.toFixed(1) : '0.0'}
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {coveredAvailableCount}/{availableCourses.length} live courses
              staffed
            </div>
            <div className="text-muted-foreground">
              Qualifications and assignments
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Career Role Alignment
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {avgRoleCoverage}%
            </CardTitle>
            <CardAction>
              <RiBriefcaseLine className="size-4 text-primary" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {topGapSkill
                ? `Top gap: ${topGapSkill.skill} (${topGapSkill.roleCount} roles)`
                : 'Full role skill alignment'}
            </div>
            <div className="text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <RiBookOpenLine className="size-3.5" />
                Across {evaluatedRoles.length} market roles
              </span>
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>
    </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
