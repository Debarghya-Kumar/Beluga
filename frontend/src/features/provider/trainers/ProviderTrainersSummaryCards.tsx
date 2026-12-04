import {
  RiBookOpenLine,
  RiGraduationCapLine,
  RiGroupLine,
  RiStarFill,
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
import type { ProviderCourse, Trainer } from '@/types/provider'

interface ProviderTrainersSummaryCardsProps {
  trainers: Trainer[]
  courses: ProviderCourse[]
}

export function ProviderTrainersSummaryCards({
  trainers,
  courses,
}: ProviderTrainersSummaryCardsProps) {
  const activeTrainersCount = trainers.filter(
    (trainer) => trainer.courseIds.length > 0,
  ).length

  const ratedTrainers = trainers.filter((trainer) => trainer.avgRating > 0)
  const avgRating =
    ratedTrainers.length > 0
      ? ratedTrainers.reduce((sum, t) => sum + t.avgRating, 0) /
        ratedTrainers.length
      : 0

  const coveredCourseIds = new Set(trainers.flatMap((t) => t.courseIds))
  const coveredAvailableCount = courses.filter(
    (course) =>
      course.status === 'AVAILABLE' && coveredCourseIds.has(course.id),
  ).length
  const totalAvailableCount = courses.filter(
    (course) => course.status === 'AVAILABLE',
  ).length

  const uniqueCities = new Set(
    trainers.map((t) => t.address.city.trim()).filter(Boolean),
  )

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-provider-trainers"
      title="Trainers Summary"
      summary={`${trainers.length} trainers · ${avgRating > 0 ? avgRating.toFixed(1) : '0.0'} rating · ${coveredAvailableCount}/${totalAvailableCount} courses covered`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Total Trainers
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {trainers.length}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <RiGroupLine className="size-3.5 text-primary" />
                {activeTrainersCount} active
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {trainers.length - activeTrainersCount} awaiting course assignment
            </div>
            <div className="text-muted-foreground">
              Verified faculty on roster
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Average Trainer Rating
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
              Across {ratedTrainers.length} rated{' '}
              {ratedTrainers.length === 1 ? 'instructor' : 'instructors'}
            </div>
            <div className="text-muted-foreground">
              Based on student course feedback
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Course Coverage
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {coveredAvailableCount}/{totalAvailableCount}
            </CardTitle>
            <CardAction>
              <RiBookOpenLine className="size-4 text-primary" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              Available courses with trainers
            </div>
            <div className="text-muted-foreground">
              Assign faculty anytime
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Hub Cities
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {uniqueCities.size}
            </CardTitle>
            <CardAction>
              <RiGraduationCapLine className="size-4 text-primary" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              Cities represented across faculty
            </div>
            <div className="text-muted-foreground">
              Phone &amp; address records verified
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>
    </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
