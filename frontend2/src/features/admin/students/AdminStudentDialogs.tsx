import { useMemo, useState } from 'react'
import {
  RiAlertLine,
  RiAwardLine,
  RiBookOpenLine,
  RiBriefcaseLine,
  RiCalendarLine,
  RiExternalLinkLine,
  RiForbidLine,
  RiGraduationCapLine,
  RiMapPinLine,
  RiPhoneLine,
  RiPlayCircleLine,
  RiUserForbidLine,
} from '@remixicon/react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { formatAdminAddress } from '@/features/admin/admin-data'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import {
  QUALIFICATION_LABELS,
  calculateAge,
} from '@/features/student/profile/student-profile-data'
import { getInitials } from '@/lib/utils'
import type { AdminStudentDetail } from '@/types/admin'
import type { StudentEnrollmentStatus } from '@/types/student'

type EnrollmentFilter = 'ALL' | StudentEnrollmentStatus

const ENROLLMENT_STATUS_LABELS: Record<StudentEnrollmentStatus, string> = {
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  KICKED: 'Course Kicked',
}

const QUICK_STUDENT_KICK_REASONS: ReadonlyArray<string> = [
  'Multiple verified plagiarism flags across capstone lab submissions.',
  'Abusive behavior reported in course feedback threads after warning.',
  'Account credential sharing or automated scraping of course media.',
  'Repeated policy violation confirmed during admin moderation review.',
]

interface AdminStudentDetailDialogProps {
  student: AdminStudentDetail | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onRequestKick: (student: AdminStudentDetail) => void
}

function AdminStudentDetailDialogBody({
  student,
  onClose,
  onRequestKick,
}: {
  student: AdminStudentDetail
  onClose: () => void
  onRequestKick: (student: AdminStudentDetail) => void
}) {
  const [statusFilter, setStatusFilter] = useState<EnrollmentFilter>('ALL')
  const age = calculateAge(student.dateOfBirth)

  const inProgressCount = student.enrollments.filter(
    (e) => e.status === 'IN_PROGRESS',
  ).length
  const completedCount = student.enrollments.filter(
    (e) => e.status === 'COMPLETED',
  ).length
  const kickedCount = student.enrollments.filter(
    (e) => e.status === 'KICKED',
  ).length

  const visibleEnrollments = useMemo(() => {
    if (statusFilter === 'ALL') return student.enrollments
    return student.enrollments.filter((e) => e.status === statusFilter)
  }, [statusFilter, student.enrollments])

  return (
    <>
      <DialogHeader>
        <div className="flex items-start justify-between gap-3 pr-6">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-10 shrink-0">
              <AvatarFallback>
                {getInitials(student.name, 'ST')}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <DialogTitle className="flex flex-wrap items-center gap-2">
                <span>{student.name}</span>
                <Badge variant="outline" className="font-mono text-xs">
                  {student.id}
                </Badge>
              </DialogTitle>
              <DialogDescription className="mt-1 flex flex-wrap items-center gap-2">
                <span>{student.currentRole}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <RiCalendarLine className="size-3.5" />
                  DOB {student.dateOfBirth}
                  {age !== null ? ` (${age} yrs)` : ''}
                </span>
              </DialogDescription>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-0.5 text-[11px] text-muted-foreground tabular-nums">
            <span>Created {student.createdAt}</span>
            <span>Updated {student.updatedAt}</span>
          </div>
        </div>
      </DialogHeader>

      <div className="flex flex-col gap-4 text-xs">
        <div className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/25 p-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <RiGraduationCapLine className="size-3.5" />
              Latest Qualification
            </span>
            <span className="font-medium text-foreground">
              {QUALIFICATION_LABELS[student.lastQualification]}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <RiBriefcaseLine className="size-3.5" />
              Employment &amp; Employer
            </span>
            <span className="font-medium text-foreground">
              {student.employmentStatus}
              {student.employer ? ` · ${student.employer}` : ' · No employer'}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <RiPhoneLine className="size-3.5" />
              Primary Phone
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {student.primaryPhone}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <RiPhoneLine className="size-3.5" />
              Secondary Phone
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {student.secondaryPhone ?? 'Not provided'}
            </span>
          </div>
        </div>

        {student.educations.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <h4 className="font-semibold text-foreground">Education History</h4>
            <div className="flex flex-col gap-1.5">
              {student.educations.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-md border bg-muted/20 px-3 py-2"
                >
                  <p className="font-medium text-foreground">
                    {entry.fieldOfStudy} (
                    {QUALIFICATION_LABELS[entry.qualification]})
                  </p>
                  <p className="text-muted-foreground">
                    {entry.institution} ({entry.startYear} to {entry.endYear})
                    {entry.gradeOrPercentage
                      ? ` · ${entry.gradeOrPercentage}`
                      : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2">
          <div className="flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <RiMapPinLine className="size-3.5 text-primary" />
              Present Address
            </span>
            <p className="leading-relaxed text-muted-foreground">
              {formatAdminAddress(student.presentAddress)}
            </p>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-medium text-foreground">
              Permanent Address
            </span>
            <p className="leading-relaxed text-muted-foreground">
              {student.sameAsPresentAddress
                ? 'Same as present address'
                : formatAdminAddress(student.permanentAddress)}
            </p>
          </div>
        </div>

        <Separator />

        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h4 className="flex items-center gap-1.5 font-semibold text-foreground">
              <RiBookOpenLine className="size-3.5 text-primary" />
              Enrollments ({student.enrollments.length})
            </h4>

            <Tabs
              value={statusFilter}
              onValueChange={(value) => {
                if (typeof value === 'string') {
                  setStatusFilter(value as EnrollmentFilter)
                }
              }}
            >
              <TabsList className="h-7">
                <TabsTrigger value="ALL" className="px-2 text-[11px]">
                  All ({student.enrollments.length})
                </TabsTrigger>
                <TabsTrigger value="IN_PROGRESS" className="px-2 text-[11px]">
                  Active ({inProgressCount})
                </TabsTrigger>
                <TabsTrigger value="COMPLETED" className="px-2 text-[11px]">
                  Done ({completedCount})
                </TabsTrigger>
                <TabsTrigger value="KICKED" className="px-2 text-[11px]">
                  Course Kicked ({kickedCount})
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {visibleEnrollments.length === 0 ? (
            <div className="rounded-lg border border-dashed p-5 text-center text-muted-foreground">
              No enrollments match the selected status filter.
            </div>
          ) : (
            <div className="flex max-h-60 flex-col gap-2 overflow-y-auto pr-1">
              {visibleEnrollments.map((enrollment) => {
                const hasSafeCert =
                  enrollment.certificateUrl &&
                  isSafeHttpUrl(enrollment.certificateUrl)

                return (
                  <div
                    key={enrollment.id}
                    className="flex flex-col gap-2 rounded-lg border bg-card p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-foreground">
                          {enrollment.courseName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          Provider: {enrollment.providerName}
                        </p>
                      </div>

                      <Badge
                        variant={
                          enrollment.status === 'KICKED'
                            ? 'destructive'
                            : enrollment.status === 'COMPLETED'
                              ? 'default'
                              : 'secondary'
                        }
                        className="text-[10px]"
                      >
                        {ENROLLMENT_STATUS_LABELS[enrollment.status]}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Progress
                        value={enrollment.progressPercent}
                        className="flex-1"
                      />
                      <span className="w-9 text-right text-[11px] font-semibold tabular-nums">
                        {enrollment.progressPercent}%
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1 truncate">
                        <RiPlayCircleLine className="size-3 shrink-0" />
                        <span className="truncate">
                          {enrollment.lastWatchedVideoTitle ??
                            'No lesson progress recorded'}
                        </span>
                      </span>

                      {hasSafeCert ? (
                        <a
                          href={enrollment.certificateUrl ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline"
                        >
                          <RiAwardLine className="size-3" />
                          Certificate
                          <RiExternalLinkLine className="size-3" />
                        </a>
                      ) : enrollment.certificateId ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px]">
                          <RiAwardLine className="size-3 text-primary" />
                          {enrollment.certificateId}
                        </span>
                      ) : null}
                    </div>

                    {enrollment.status === 'KICKED' && enrollment.kickReason ? (
                      <div className="rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-[11px]">
                        <span className="font-semibold text-destructive">
                          Course kick reason:{' '}
                        </span>
                        <span className="text-muted-foreground">
                          {enrollment.kickReason}
                        </span>
                        {enrollment.rejoinRequested ? (
                          <Badge variant="outline" className="ml-2 text-[10px]">
                            Rejoin Requested
                          </Badge>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive sm:mr-auto"
          onClick={() => {
            onClose()
            onRequestKick(student)
          }}
        >
          <RiUserForbidLine />
          Kick Student
        </Button>

        <Button type="button" variant="outline" onClick={onClose}>
          Close
        </Button>
      </DialogFooter>
    </>
  )
}

export function AdminStudentDetailDialog({
  student,
  open,
  onOpenChange,
  onRequestKick,
}: AdminStudentDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {student ? (
          <AdminStudentDetailDialogBody
            key={student.id}
            student={student}
            onClose={() => onOpenChange(false)}
            onRequestKick={onRequestKick}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

interface KickAdminStudentDialogProps {
  student: AdminStudentDetail | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirmKick: (student: AdminStudentDetail, reason: string) => void
}

function KickStudentForm({
  student,
  onClose,
  onConfirmKick,
}: {
  student: AdminStudentDetail
  onClose: () => void
  onConfirmKick: (student: AdminStudentDetail, reason: string) => void
}) {
  const [reason, setReason] = useState('')
  const trimmedReason = reason.trim()
  const isReasonValid = trimmedReason.length > 0

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!isReasonValid) return
    onConfirmKick(student, trimmedReason)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <RiUserForbidLine className="size-4 text-destructive" />
          Kick Student from Platform
        </DialogTitle>
        <DialogDescription>
          Enter the platform moderation reason for removing {student.name} (
          {student.id}).
        </DialogDescription>
      </DialogHeader>

      <Alert variant="destructive">
        <RiAlertLine />
        <AlertTitle>Platform-level account suspension</AlertTitle>
        <AlertDescription>
          Active login tokens will be revoked and the student will be moved to
          the Kicked moderation log with this audit reason.
        </AlertDescription>
      </Alert>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_STUDENT_KICK_REASONS.map((preset) => (
          <Button
            key={preset}
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setReason(preset)}
          >
            {preset}
          </Button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="kick-admin-student-reason">Platform Kick Reason</Label>
        <Textarea
          id="kick-admin-student-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Document the plagiarism report, abuse incident, or terms breach..."
          rows={4}
          autoFocus
        />
        <p className="text-xs text-muted-foreground">
          {isReasonValid
            ? 'Reason documented. Click Kick Student to move this account to Kicked.'
            : 'A non-empty audit reason is required before kicking a student.'}
        </p>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="destructive" disabled={!isReasonValid}>
          <RiForbidLine />
          Kick Student
        </Button>
      </DialogFooter>
    </form>
  )
}

export function KickAdminStudentDialog({
  student,
  open,
  onOpenChange,
  onConfirmKick,
}: KickAdminStudentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {student ? (
          <KickStudentForm
            key={student.id}
            student={student}
            onClose={() => onOpenChange(false)}
            onConfirmKick={onConfirmKick}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
