import {
  RiArrowRightLine,
  RiBookOpenLine,
  RiBuildingLine,
  RiFeedbackLine,
  RiForbidLine,
  RiGraduationCapLine,
  RiStarFill,
  RiTimeLine,
  RiUserFollowLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { AnimatedSection } from '@/components/shared/MotionPrimitives'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { AdminProviderRecord } from '@/features/admin/admin-data'
import type { FeedbackEntry } from '@/features/feedback/feedback-data'
import { PROVIDER_TYPE_LABELS } from '@/features/provider/profile/provider-profile-data'
import { getInitials } from '@/lib/utils'
import { ROUTES } from '@/routes/route-registry'
import type {
  AdminStudentDetail,
  KickedProviderRecord,
  KickedStudentRecord,
  PendingProvider,
} from '@/types/admin'

interface AdminOverviewSectionsProps {
  pendingProviders: PendingProvider[]
  providers: AdminProviderRecord[]
  students: AdminStudentDetail[]
  kickedProviders: KickedProviderRecord[]
  kickedStudents: KickedStudentRecord[]
  feedbackItems: FeedbackEntry[]
}

export function AdminOverviewSections({
  pendingProviders,
  providers,
  students,
  kickedProviders,
  kickedStudents,
  feedbackItems,
}: AdminOverviewSectionsProps) {
  const recentFeedback = [...feedbackItems]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3)

  const kickedCombined = [
    ...kickedProviders.map((item) => ({
      id: item.providerId,
      kind: 'Provider' as const,
      name: item.name,
      subline: `Owner: ${item.ownerName}`,
      removedAt: item.removedAt,
      reason: item.reason,
    })),
    ...kickedStudents.map((item) => ({
      id: item.studentId,
      kind: 'Student' as const,
      name: item.name,
      subline: 'Learner account',
      removedAt: item.removedAt,
      reason: item.reason,
    })),
  ].sort((a, b) => b.removedAt.localeCompare(a.removedAt))

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <AnimatedSection>
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <RiTimeLine className="size-4 text-primary" />
                  Pending Review Queue
                </CardTitle>
                <CardDescription>
                  {pendingProviders.length} course provider registrations waiting
                  for verification
                </CardDescription>
              </div>

              <Link
                to={ROUTES.admin.pendingReview}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
              >
                Open Pending Review
                <RiArrowRightLine />
              </Link>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-2.5">
            {pendingProviders.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                No pending course provider registrations waiting right now.
              </div>
            ) : (
              pendingProviders.map((provider) => (
                <div
                  key={provider.id}
                  className="flex flex-col gap-2 rounded-lg border p-3.5 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {provider.name}
                      </span>
                      <Badge
                        variant={
                          provider.providerType === 'GOVERNMENT'
                            ? 'secondary'
                            : 'outline'
                        }
                      >
                        {PROVIDER_TYPE_LABELS[provider.providerType]}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {provider.id}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      Owner: {provider.ownerName} · {provider.address.city},{' '}
                      {provider.address.state} · {provider.primaryPhone}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground tabular-nums">
                    <span>Submitted {provider.submittedAt}</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </AnimatedSection>

      <AnimatedSection>
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <RiBuildingLine className="size-4 text-primary" />
                  Course Providers Overview
                </CardTitle>
                <CardDescription>
                  Verified training partners, running vs discontinued courses,
                  and average ratings
                </CardDescription>
              </div>

              <Link
                to={ROUTES.admin.courseProviders}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
              >
                Open Course Providers
                <RiArrowRightLine />
              </Link>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-2.5">
            {providers.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                No verified course providers currently active.
              </div>
            ) : (
              providers.map((provider) => (
                <div
                  key={provider.id}
                  className="flex flex-col gap-2.5 rounded-lg border p-3.5 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {provider.name}
                      </span>
                      <Badge
                        variant={
                          provider.providerType === 'GOVERNMENT'
                            ? 'secondary'
                            : 'outline'
                        }
                      >
                        {PROVIDER_TYPE_LABELS[provider.providerType]}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      Owner: {provider.ownerName} · {provider.address.city},{' '}
                      {provider.address.state}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                      <RiStarFill className="size-3.5 text-amber-500" />
                      {provider.avgRating.toFixed(1)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <RiBookOpenLine className="size-3.5" />
                      {provider.runningCoursesCount} running /{' '}
                      {provider.discontinuedCoursesCount} closed
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <RiUserFollowLine className="size-3.5" />
                      {provider.enlistedStudentsCount} students
                    </span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </AnimatedSection>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AnimatedSection className="h-full">
          <Card className="h-full">
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <RiGraduationCapLine className="size-4 text-primary" />
                    Students Summary
                  </CardTitle>
                  <CardDescription>
                    {students.length} active student profiles and course
                    progress
                  </CardDescription>
                </div>

                <Link
                  to={ROUTES.admin.students}
                  className={buttonVariants({ variant: 'outline', size: 'xs' })}
                >
                  Open Students
                  <RiArrowRightLine />
                </Link>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-2.5">
              {students.length === 0 ? (
                <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                  No active student accounts right now.
                </div>
              ) : (
                students.map((student) => {
                  const activeCount = student.enrollments.filter(
                    (e) => e.status === 'IN_PROGRESS',
                  ).length
                  const completedCount = student.enrollments.filter(
                    (e) => e.status === 'COMPLETED',
                  ).length
                  const kickedCount = student.enrollments.filter(
                    (e) => e.status === 'KICKED',
                  ).length

                  return (
                    <div
                      key={student.id}
                      className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <Avatar className="size-8 shrink-0">
                          <AvatarFallback className="text-xs">
                            {getInitials(student.name, 'ST')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-semibold">
                              {student.name}
                            </span>
                            <Badge
                              variant="outline"
                              className="font-mono text-[10px]"
                            >
                              {student.id}
                            </Badge>
                          </div>
                          <p className="truncate text-xs text-muted-foreground">
                            {student.currentRole} · {student.presentAddress.city},{' '}
                            {student.presentAddress.state}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
                        <Badge variant="secondary">{activeCount} active</Badge>
                        <Badge variant="outline">{completedCount} done</Badge>
                        {kickedCount > 0 ? (
                          <Badge variant="destructive">
                            {kickedCount} kicked
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  )
                })
              )}
            </CardContent>
          </Card>
        </AnimatedSection>

        <AnimatedSection className="h-full">
          <Card className="h-full">
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <RiForbidLine className="size-4 text-destructive" />
                    Kicked Accounts Summary
                  </CardTitle>
                  <CardDescription>
                    Removed course providers and students with audit reasons
                  </CardDescription>
                </div>

                <Link
                  to={ROUTES.admin.kicked}
                  className={buttonVariants({ variant: 'outline', size: 'xs' })}
                >
                  Open Kicked
                  <RiArrowRightLine />
                </Link>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-2.5">
              {kickedCombined.length === 0 ? (
                <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                  No kicked provider or student accounts recorded.
                </div>
              ) : (
                kickedCombined.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-col gap-1.5 rounded-lg border p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">
                          {entry.name}
                        </span>
                        <Badge
                          variant={
                            entry.kind === 'Provider'
                              ? 'destructive'
                              : 'secondary'
                          }
                          className="text-[10px]"
                        >
                          {entry.kind}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="font-mono text-[10px]"
                        >
                          {entry.id}
                        </Badge>
                      </div>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        Removed {entry.removedAt}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {entry.reason}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>

      <AnimatedSection>
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <RiFeedbackLine className="size-4 text-primary" />
                  Recent Platform Feedback
                </CardTitle>
                <CardDescription>
                  Latest submissions shared from Student and Course Provider
                  portals
                </CardDescription>
              </div>

              <Link
                to={ROUTES.admin.feedback}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
              >
                Open Feedback
                <RiArrowRightLine />
              </Link>
            </div>
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-3 @2xl/main:grid-cols-3">
            {recentFeedback.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 rounded-lg border p-3"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="text-[10px]">
                      {item.authorRole === 'provider'
                        ? 'Course Provider'
                        : 'Student'}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums">
                      <RiStarFill className="size-3 text-amber-500" />
                      {item.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs font-semibold leading-snug text-foreground">
                    {item.subject}
                  </p>
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                    {item.message}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 border-t pt-2 text-[10px] text-muted-foreground">
                  <span className="truncate">{item.authorName}</span>
                  <span>{item.status}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  )
}
