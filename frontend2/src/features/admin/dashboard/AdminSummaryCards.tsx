import {
  RiBuildingLine,
  RiFeedbackLine,
  RiForbidLine,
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
import type { AdminProviderRecord } from '@/features/admin/admin-data'
import type { FeedbackEntry } from '@/features/feedback/feedback-data'
import type {
  AdminStudentDetail,
  KickedProviderRecord,
  KickedStudentRecord,
  PendingProvider,
} from '@/types/admin'

interface AdminSummaryCardsProps {
  pendingProviders: PendingProvider[]
  providers: AdminProviderRecord[]
  students: AdminStudentDetail[]
  kickedProviders: KickedProviderRecord[]
  kickedStudents: KickedStudentRecord[]
  feedbackItems: FeedbackEntry[]
}

export function AdminSummaryCards({
  pendingProviders,
  providers,
  students,
  kickedProviders,
  kickedStudents,
  feedbackItems,
}: AdminSummaryCardsProps) {
  const pendingGovCount = pendingProviders.filter(
    (p) => p.providerType === 'GOVERNMENT',
  ).length
  const totalRunningCourses = providers.reduce(
    (sum, p) => sum + p.runningCoursesCount,
    0,
  )
  const avgProviderRating =
    providers.length > 0
      ? providers.reduce((sum, p) => sum + p.avgRating, 0) / providers.length
      : 0

  const totalEnrollments = students.reduce(
    (sum, s) => sum + s.enrollments.filter((e) => e.status !== 'KICKED').length,
    0,
  )
  const completedEnrollments = students.reduce(
    (sum, s) =>
      sum + s.enrollments.filter((e) => e.status === 'COMPLETED').length,
    0,
  )

  const totalKicked = kickedProviders.length + kickedStudents.length
  const avgFeedbackRating =
    feedbackItems.length > 0
      ? feedbackItems.reduce((sum, f) => sum + f.rating, 0) /
        feedbackItems.length
      : 0

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-admin-dashboard"
      title="Platform Summary"
      summary={`${pendingProviders.length} pending review · ${providers.length} providers · ${students.length} students · ${totalKicked} kicked · ${feedbackItems.length} feedback`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Pending Review
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {pendingProviders.length}
              </CardTitle>
              <CardAction>
                <RiTimeLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {pendingProviders.length - pendingGovCount} private ·{' '}
                {pendingGovCount} government
              </div>
              <div className="text-muted-foreground">
                Provider applications awaiting audit
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Verified Providers
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {providers.length}
              </CardTitle>
              <CardAction>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                  <RiStarFill className="size-3.5 text-amber-500" />
                  {avgProviderRating.toFixed(1)}
                </span>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {totalRunningCourses} running courses
              </div>
              <div className="text-muted-foreground">
                Active trusted training organizations
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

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
                {totalEnrollments} enrollments · {completedEnrollments} completed
              </div>
              <div className="text-muted-foreground">
                Verified learner accounts
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Moderation &amp; Feedback
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {totalKicked} kicked
              </CardTitle>
              <CardAction>
                <RiForbidLine className="size-4 text-destructive" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="flex items-center gap-1.5 font-medium">
                <RiFeedbackLine className="size-3.5 text-primary" />
                <span>
                  {feedbackItems.length} feedback ({avgFeedbackRating.toFixed(1)}/5)
                </span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <RiBuildingLine className="size-3" />
                <span>
                  {kickedProviders.length} providers · {kickedStudents.length}{' '}
                  students
                </span>
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>
      </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
