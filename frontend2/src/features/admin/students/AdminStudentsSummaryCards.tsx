import {
  RiAwardLine,
  RiBookOpenLine,
  RiForbidLine,
  RiGraduationCapLine,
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
import type { AdminStudentDetail, KickedStudentRecord } from '@/types/admin'

interface AdminStudentsSummaryCardsProps {
  students: AdminStudentDetail[]
  kickedStudents: KickedStudentRecord[]
}

export function AdminStudentsSummaryCards({
  students,
  kickedStudents,
}: AdminStudentsSummaryCardsProps) {
  const employedCount = students.filter(
    (s) => s.employmentStatus === 'Employed' || Boolean(s.employer),
  ).length
  const totalEnrollments = students.reduce(
    (sum, s) => sum + s.enrollments.length,
    0,
  )
  const inProgressCount = students.reduce(
    (sum, s) =>
      sum + s.enrollments.filter((e) => e.status === 'IN_PROGRESS').length,
    0,
  )
  const completedCount = students.reduce(
    (sum, s) =>
      sum + s.enrollments.filter((e) => e.status === 'COMPLETED').length,
    0,
  )
  const courseKickedCount = students.reduce(
    (sum, s) => sum + s.enrollments.filter((e) => e.status === 'KICKED').length,
    0,
  )

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-admin-students"
      title="Students Summary"
      summary={`${students.length} active · ${totalEnrollments} enrollments · ${completedCount} completed · ${kickedStudents.length} platform kicked`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Active Students
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {students.length}
              </CardTitle>
              <CardAction>
                <RiGraduationCapLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {employedCount} employed · {students.length - employedCount}{' '}
                studying or seeking
              </div>
              <div className="text-muted-foreground">
                Verified learner accounts on platform
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Enrollments
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {totalEnrollments}
              </CardTitle>
              <CardAction>
                <RiBookOpenLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {inProgressCount} in progress · {completedCount} completed
              </div>
              <div className="text-muted-foreground">
                Tracked course registrations across providers
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Earned Certificates
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {completedCount}
              </CardTitle>
              <CardAction>
                <RiAwardLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {courseKickedCount} course-level{' '}
                {courseKickedCount === 1 ? 'kick' : 'kicks'} logged
              </div>
              <div className="text-muted-foreground">
                Completed courses retain issued certificates
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Platform Kicked
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {kickedStudents.length}
              </CardTitle>
              <CardAction>
                <RiForbidLine className="size-4 text-destructive" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Accounts suspended from login
              </div>
              <div className="text-muted-foreground">
                Managed in Kicked moderation archive
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>
      </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
