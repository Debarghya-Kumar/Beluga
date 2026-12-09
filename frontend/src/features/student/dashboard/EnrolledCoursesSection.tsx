import { useState } from 'react'
import {
  RiAlertLine,
  RiAwardLine,
  RiBookOpenLine,
  RiCheckLine,
  RiCheckboxCircleLine,
  RiFileCopyLine,
  RiGiftLine,
  RiPlayCircleLine,
  RiRefreshLine,
  RiSendPlaneLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useViewMode } from '@/hooks/useViewMode'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import type {
  AlternativeCourseOffer,
  StudentEnrollment,
} from '@/types/student'

interface EnrolledCoursesSectionProps {
  enrollments: StudentEnrollment[]
  alternativeOffers: AlternativeCourseOffer[]
  onReviseCourse: (enrollmentId: string) => void
  onResumeCourse: (enrollmentId: string) => void
  onRequestRejoin: (enrollmentId: string, message: string) => void
  onClaimAlternative: (
    enrollmentId: string,
    offer: AlternativeCourseOffer,
  ) => void
}

export function EnrolledCoursesSection({
  enrollments,
  alternativeOffers,
  onReviseCourse,
  onResumeCourse,
  onRequestRejoin,
  onClaimAlternative,
}: EnrolledCoursesSectionProps) {
  const [rejoinTarget, setRejoinTarget] = useState<StudentEnrollment | null>(
    null,
  )
  const [rejoinNote, setRejoinNote] = useState('')
  const [remedyTarget, setRemedyTarget] = useState<StudentEnrollment | null>(
    null,
  )
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([])
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useViewMode('dashboard-enrolled', 'list')

  const dismissAlert = (enrollmentId: string) => {
    setDismissedAlerts((prev) =>
      prev.includes(enrollmentId) ? prev : [...prev, enrollmentId],
    )
  }

  const showAlert = (enrollmentId: string) => {
    setDismissedAlerts((prev) => prev.filter((id) => id !== enrollmentId))
  }

  const handleCopyNotice = async (enrollment: StudentEnrollment) => {
    const text = `${enrollment.courseName} (${enrollment.providerName}): ${enrollment.trustAlertMessage ?? ''}`
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(enrollment.id)
      toast.success('Alert details copied to clipboard.')
      setTimeout(() => setCopiedId((cur) => (cur === enrollment.id ? null : cur)), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  const handleSubmitRejoin = (event: React.FormEvent) => {
    event.preventDefault()
    if (!rejoinTarget || !rejoinNote.trim()) return
    onRequestRejoin(rejoinTarget.id, rejoinNote.trim())
    setRejoinTarget(null)
    setRejoinNote('')
  }

  const renderList = (items: StudentEnrollment[]) => {
    if (items.length === 0) {
      return (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No courses in this status.
        </p>
      )
    }

    return (
      <div
        className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 gap-3 md:grid-cols-2'
            : 'flex flex-col gap-3'
        }
      >
        {items.map((enrollment) => {
          const isAlertVisible =
            enrollment.providerUntrusted &&
            Boolean(enrollment.trustAlertMessage) &&
            !dismissedAlerts.includes(enrollment.id)

          return (
            <div
              key={enrollment.id}
              className="flex flex-col gap-3 rounded-lg border p-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{enrollment.courseName}</span>
                    {enrollment.isFreeReplacement ? (
                      <span className="text-xs font-medium text-primary">
                        Free replacement
                      </span>
                    ) : null}
                    {enrollment.status === 'IN_PROGRESS' &&
                    enrollment.certificateId ? (
                      <span className="text-xs text-muted-foreground">
                        Revising, certificate kept
                      </span>
                    ) : null}
                    {enrollment.providerUntrusted && !isAlertVisible ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => showAlert(enrollment.id)}
                      >
                        Show Alert
                      </Button>
                    ) : null}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Provider: {enrollment.providerName}
                  </div>
                </div>

                {enrollment.status === 'COMPLETED' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                    <RiCheckboxCircleLine className="size-3.5 text-primary" />
                    Finished
                  </span>
                ) : enrollment.status === 'IN_PROGRESS' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <RiPlayCircleLine className="size-3.5 text-primary" />
                    In Progress, {enrollment.progressPercent}%
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-destructive">
                    Kicked
                  </span>
                )}
              </div>

              {isAlertVisible ? (
                <Alert
                  variant="destructive"
                  onClose={() => dismissAlert(enrollment.id)}
                  closeLabel="Close untrusted provider alert"
                >
                  <RiAlertLine />
                  <AlertTitle>Untrusted Course Provider</AlertTitle>
                  <AlertDescription className="flex flex-col gap-2.5">
                    <span>{enrollment.trustAlertMessage}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {enrollment.remedyEligible ? (
                        <Button
                          size="xs"
                          variant="default"
                          onClick={() => setRemedyTarget(enrollment)}
                        >
                          <RiGiftLine />
                          Claim Remedy
                        </Button>
                      ) : null}
                      <ActionTooltip label="Copy untrusted provider notice">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => handleCopyNotice(enrollment)}
                        >
                          {copiedId === enrollment.id ? (
                            <RiCheckLine />
                          ) : (
                            <RiFileCopyLine />
                          )}
                          {copiedId === enrollment.id ? 'Copied' : 'Copy'}
                        </Button>
                      </ActionTooltip>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => dismissAlert(enrollment.id)}
                      >
                        OK
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              ) : null}

              {enrollment.status === 'IN_PROGRESS' ? (
                <div className="flex flex-col gap-2">
                  <Progress value={enrollment.progressPercent} />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>
                      Last watched:{' '}
                      <strong className="font-medium text-foreground">
                        {enrollment.lastWatchedVideoTitle ?? 'Not started'}
                      </strong>
                    </span>
                    {!enrollment.providerUntrusted ? (
                      <ActionTooltip
                        label={`Continue from ${enrollment.lastWatchedVideoTitle ?? 'last lesson'}`}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onResumeCourse(enrollment.id)}
                        >
                          <RiPlayCircleLine />
                          Resume Video
                        </Button>
                      </ActionTooltip>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {enrollment.status === 'COMPLETED' ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <RiAwardLine className="size-4 text-primary" />
                    Certificate received and active
                  </span>
                  <div className="flex items-center gap-2">
                    {enrollment.certificateUrl ? (
                      <a
                        href={enrollment.certificateUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-medium underline underline-offset-4"
                      >
                        View Certificate
                      </a>
                    ) : null}
                    <ActionTooltip label="Restart course from Lesson 1 while keeping certificate">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onReviseCourse(enrollment.id)}
                      >
                        <RiRefreshLine />
                        Revise
                      </Button>
                    </ActionTooltip>
                  </div>
                </div>
              ) : null}

              {enrollment.status === 'KICKED' ? (
                <div className="flex flex-col gap-2 rounded-md bg-muted/50 p-2.5 text-xs">
                  <div>
                    <span className="font-medium text-foreground">
                      Reason:{' '}
                    </span>
                    <span className="text-muted-foreground">
                      {enrollment.kickReason ?? 'No reason provided.'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">
                      Paused at:{' '}
                      {enrollment.lastWatchedVideoTitle ?? 'Lesson 1'}
                    </span>
                    <Button
                      size="sm"
                      variant={
                        enrollment.rejoinRequested ? 'secondary' : 'outline'
                      }
                      disabled={enrollment.rejoinRequested}
                      onClick={() => setRejoinTarget(enrollment)}
                    >
                      <RiSendPlaneLine />
                      {enrollment.rejoinRequested
                        ? 'Rejoin Requested'
                        : 'Request to Rejoin'}
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiBookOpenLine className="size-4 text-primary" />
            Enrolled Courses
          </CardTitle>
          <CardDescription>
            Finished courses with certificates, in-progress video resume, and
            kick appeals
          </CardDescription>
          <CardAction>
            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch enrolled courses layout"
            />
          </CardAction>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All ({enrollments.length})</TabsTrigger>
              <TabsTrigger value="in-progress">
                In Progress (
                {enrollments.filter((e) => e.status === 'IN_PROGRESS').length})
              </TabsTrigger>
              <TabsTrigger value="finished">
                Finished (
                {enrollments.filter((e) => e.status === 'COMPLETED').length})
              </TabsTrigger>
              <TabsTrigger value="kicked">
                Kicked (
                {enrollments.filter((e) => e.status === 'KICKED').length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="pt-3">
              {renderList(enrollments)}
            </TabsContent>
            <TabsContent value="in-progress" className="pt-3">
              {renderList(
                enrollments.filter((e) => e.status === 'IN_PROGRESS'),
              )}
            </TabsContent>
            <TabsContent value="finished" className="pt-3">
              {renderList(enrollments.filter((e) => e.status === 'COMPLETED'))}
            </TabsContent>
            <TabsContent value="kicked" className="pt-3">
              {renderList(enrollments.filter((e) => e.status === 'KICKED'))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(rejoinTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejoinTarget(null)
            setRejoinNote('')
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmitRejoin} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>Request to Rejoin Course</DialogTitle>
              <DialogDescription>
                Request access to resume{' '}
                <strong>{rejoinTarget?.courseName}</strong> from{' '}
                {rejoinTarget?.lastWatchedVideoTitle ?? 'where you left off'}.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              <Label htmlFor="rejoin-note">Message to Course Provider</Label>
              <Textarea
                id="rejoin-note"
                value={rejoinNote}
                onChange={(e) => setRejoinNote(e.target.value)}
                placeholder="Explain how you will complete the remaining modules..."
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejoinTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!rejoinNote.trim()}>
                Send Rejoin Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(remedyTarget)}
        onOpenChange={(open) => {
          if (!open) setRemedyTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Claim Free Alternative & 95% Coupon</DialogTitle>
            <DialogDescription>
              Because {remedyTarget?.providerName} is no longer trusted, choose
              one verified replacement course at zero cost and receive a 95% off
              certification coupon.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2.5">
            {alternativeOffers.map((offer) => (
              <div
                key={offer.id}
                className="flex items-start justify-between gap-3 rounded-lg border p-3"
              >
                <div className="min-w-0">
                  <div className="font-medium">{offer.courseName}</div>
                  <div className="text-xs text-muted-foreground">
                    {offer.providerName} · {offer.durationDays} days · Free
                    replacement
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Skills: {offer.matchedSkills.join(', ')}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    if (!remedyTarget) return
                    onClaimAlternative(remedyTarget.id, offer)
                    setRemedyTarget(null)
                  }}
                >
                  Select Free
                </Button>
              </div>
            ))}
          </div>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </>
  )
}
