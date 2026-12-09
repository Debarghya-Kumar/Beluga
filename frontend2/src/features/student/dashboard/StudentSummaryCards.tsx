import {
  RiAwardLine,
  RiBookOpenLine,
  RiBriefcaseLine,
  RiSparklingLine,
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
import type { StudentEnrollment } from '@/types/student'

interface StudentSummaryCardsProps {
  coveredUniqueSkills: number
  totalUniqueSkills: number
  skillScorePercent: number
  selectedRoleCount: number
  enrollments: StudentEnrollment[]
  certificateCount: number
  projectCount: number
  activeCouponCount: number
}

export function StudentSummaryCards({
  coveredUniqueSkills,
  totalUniqueSkills,
  skillScorePercent,
  selectedRoleCount,
  enrollments,
  certificateCount,
  projectCount,
  activeCouponCount,
}: StudentSummaryCardsProps) {
  const completedCount = enrollments.filter(
    (e) => e.status === 'COMPLETED',
  ).length
  const inProgressCount = enrollments.filter(
    (e) => e.status === 'IN_PROGRESS',
  ).length
  const kickedCount = enrollments.filter((e) => e.status === 'KICKED').length

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-student-dashboard"
      title="Dashboard Summary"
      summary={`${skillScorePercent}% skills · ${selectedRoleCount} roles · ${enrollments.length} courses · ${certificateCount} certificates`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Skills Score
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {coveredUniqueSkills}/{totalUniqueSkills}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <RiSparklingLine className="size-3.5 text-primary" />
                {skillScorePercent}%
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {totalUniqueSkills - coveredUniqueSkills} skills left across goal
              roles
            </div>
            <div className="text-muted-foreground">
              Calculated from selected roles
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Target Roles
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {selectedRoleCount}
            </CardTitle>
            <CardAction>
              <RiBriefcaseLine className="size-4 text-muted-foreground" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              Drives AI gap checks and courses
            </div>
            <div className="text-muted-foreground">
              Add or remove roles anytime
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Enrolled Courses
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {enrollments.length}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <RiBookOpenLine className="size-3.5" />
                {inProgressCount} active
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {completedCount} finished, {kickedCount} kicked
            </div>
            <div className="text-muted-foreground">
              Resume videos or revise finished courses
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Certificates and Projects
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {certificateCount} / {projectCount}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <RiAwardLine className="size-3.5" />
                {activeCouponCount > 0 ? `${activeCouponCount} coupon` : null}
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              Course and external credentials
            </div>
            <div className="text-muted-foreground">
              Attached to your student portfolio
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>
    </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
