import { useMemo, useState } from 'react'
import {
  RiAlertLine,
  RiBookOpenLine,
  RiBuildingLine,
  RiCalendarLine,
  RiExternalLinkLine,
  RiForbidLine,
  RiGlobalLine,
  RiGovernmentLine,
  RiMapPinLine,
  RiPhoneLine,
  RiStarFill,
  RiUserFollowLine,
  RiUserLine,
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
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  formatAdminAddress,
  getCoursesForAdminProvider,
  type AdminProviderRecord,
} from '@/features/admin/admin-data'
import { COURSE_STATUS_LABELS } from '@/features/provider/courses/provider-courses-data'
import { PROVIDER_TYPE_LABELS } from '@/features/provider/profile/provider-profile-data'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import { getInitials } from '@/lib/utils'

type CourseStatusFilter = 'ALL' | 'AVAILABLE' | 'DISCONTINUED'

const QUICK_KICK_REASONS: ReadonlyArray<string> = [
  'Repeated verification failures for instructor credentials.',
  'Unapproved syllabus changes across active enrolled cohorts.',
  'Sustained student complaints regarding missing support and misleading course scope.',
  'Compliance audit failure requiring immediate account suspension.',
]

interface AdminProviderDetailDialogProps {
  provider: AdminProviderRecord | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onRequestKick: (provider: AdminProviderRecord) => void
}

function AdminProviderDetailDialogBody({
  provider,
  onClose,
  onRequestKick,
}: {
  provider: AdminProviderRecord
  onClose: () => void
  onRequestKick: (provider: AdminProviderRecord) => void
}) {
  const [courseFilter, setCourseFilter] = useState<CourseStatusFilter>('ALL')
  const courses = useMemo(() => getCoursesForAdminProvider(provider), [provider])

  const runningCourses = courses.filter((c) => c.status === 'AVAILABLE')
  const discontinuedCourses = courses.filter(
    (c) => c.status === 'DISCONTINUED',
  )
  const visibleCourses = useMemo(() => {
    if (courseFilter === 'AVAILABLE') return runningCourses
    if (courseFilter === 'DISCONTINUED') return discontinuedCourses
    return courses
  }, [courseFilter, courses, discontinuedCourses, runningCourses])

  const hasSafeWebsite = isSafeHttpUrl(provider.websiteUrl)

  return (
    <>
      <DialogHeader>
        <div className="flex items-start justify-between gap-3 pr-6">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-10 shrink-0">
              <AvatarFallback>
                {getInitials(provider.name, 'PR')}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <DialogTitle className="flex flex-wrap items-center gap-2">
                <span>{provider.name}</span>
                <Badge variant="outline" className="font-mono text-xs">
                  {provider.id}
                </Badge>
              </DialogTitle>
              <DialogDescription className="mt-1 flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    provider.providerType === 'GOVERNMENT'
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {provider.providerType === 'GOVERNMENT' ? (
                    <RiGovernmentLine />
                  ) : (
                    <RiBuildingLine />
                  )}
                  {PROVIDER_TYPE_LABELS[provider.providerType]}
                </Badge>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <RiCalendarLine className="size-3.5" />
                  Joined {provider.joinedAt}
                </span>
              </DialogDescription>
            </div>
          </div>

          <div className="inline-flex shrink-0 items-center gap-1 rounded-md border bg-muted/40 px-2.5 py-1 text-xs font-semibold tabular-nums">
            <RiStarFill className="size-3.5 text-amber-500" />
            <span>
              {provider.avgRating > 0 ? provider.avgRating.toFixed(1) : 'New'}
            </span>
          </div>
        </div>
      </DialogHeader>

      <div className="flex flex-col gap-4 text-xs">
        <div className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/25 p-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <RiUserLine className="size-3.5" />
              Owner / Principal
            </span>
            <span className="font-medium text-foreground">
              {provider.ownerName}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <RiGlobalLine className="size-3.5" />
              Website
            </span>
            {hasSafeWebsite ? (
              <a
                href={provider.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1 font-medium text-primary hover:underline"
              >
                <span className="truncate">{provider.websiteUrl}</span>
                <RiExternalLinkLine className="size-3 shrink-0" />
              </a>
            ) : (
              <span className="font-medium text-foreground">
                {provider.websiteUrl}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <RiPhoneLine className="size-3.5" />
              Primary Phone
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {provider.primaryPhone}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <RiPhoneLine className="size-3.5" />
              Secondary Phone
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {provider.secondaryPhone ?? 'Not provided'}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 rounded-lg border bg-muted/20 p-3">
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <RiMapPinLine className="size-3.5 text-primary" />
            Registered Address
          </span>
          <p className="leading-relaxed text-muted-foreground">
            {formatAdminAddress(provider.address)}
          </p>
        </div>

        <Separator />

        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h4 className="flex items-center gap-1.5 font-semibold text-foreground">
              <RiBookOpenLine className="size-3.5 text-primary" />
              Courses Catalog ({courses.length})
            </h4>

            <Tabs
              value={courseFilter}
              onValueChange={(value) => {
                if (typeof value === 'string') {
                  setCourseFilter(value as CourseStatusFilter)
                }
              }}
            >
              <TabsList className="h-7">
                <TabsTrigger value="ALL" className="px-2 text-[11px]">
                  All ({courses.length})
                </TabsTrigger>
                <TabsTrigger value="AVAILABLE" className="px-2 text-[11px]">
                  Running ({runningCourses.length})
                </TabsTrigger>
                <TabsTrigger value="DISCONTINUED" className="px-2 text-[11px]">
                  Closed ({discontinuedCourses.length})
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {visibleCourses.length === 0 ? (
            <div className="rounded-lg border border-dashed p-5 text-center text-muted-foreground">
              {courses.length === 0
                ? 'This verified provider has not published any courses yet.'
                : 'No courses match the selected status filter.'}
            </div>
          ) : (
            <div className="flex max-h-60 flex-col gap-2 overflow-y-auto pr-1">
              {visibleCourses.map((course) => (
                <div
                  key={course.id}
                  className="flex flex-col gap-2 rounded-lg border bg-card p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">
                        {course.name}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                        {course.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge
                        variant={
                          course.status === 'DISCONTINUED'
                            ? 'destructive'
                            : 'secondary'
                        }
                        className="text-[10px]"
                      >
                        {COURSE_STATUS_LABELS[course.status]}
                      </Badge>
                      <span className="inline-flex items-center gap-1 rounded border bg-muted/40 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums">
                        <RiStarFill className="size-3 text-amber-500" />
                        {course.avgRating > 0
                          ? course.avgRating.toFixed(1)
                          : 'New'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>
                      {course.level} · {course.durationDays} days
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <RiUserFollowLine className="size-3" />
                      {course.enlistedCount} learners
                    </span>
                  </div>

                  {course.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {course.skills.slice(0, 4).map((skill) => (
                        <Badge
                          key={skill}
                          variant="outline"
                          className="text-[10px]"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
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
            onRequestKick(provider)
          }}
        >
          <RiForbidLine />
          Kick Provider
        </Button>

        <Button type="button" variant="outline" onClick={onClose}>
          Close
        </Button>
      </DialogFooter>
    </>
  )
}

export function AdminProviderDetailDialog({
  provider,
  open,
  onOpenChange,
  onRequestKick,
}: AdminProviderDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {provider ? (
          <AdminProviderDetailDialogBody
            key={provider.id}
            provider={provider}
            onClose={() => onOpenChange(false)}
            onRequestKick={onRequestKick}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

interface KickAdminProviderDialogProps {
  provider: AdminProviderRecord | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirmKick: (provider: AdminProviderRecord, reason: string) => void
}

function KickProviderForm({
  provider,
  onClose,
  onConfirmKick,
}: {
  provider: AdminProviderRecord
  onClose: () => void
  onConfirmKick: (provider: AdminProviderRecord, reason: string) => void
}) {
  const [reason, setReason] = useState('')
  const trimmedReason = reason.trim()
  const isReasonValid = trimmedReason.length > 0

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!isReasonValid) return
    onConfirmKick(provider, trimmedReason)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <RiForbidLine className="size-4 text-destructive" />
          Kick Course Provider from Platform
        </DialogTitle>
        <DialogDescription>
          Enter the compliance reason for removing {provider.name} ({provider.id}
          ).
        </DialogDescription>
      </DialogHeader>

      <Alert variant="destructive">
        <RiAlertLine />
        <AlertTitle>Impact on courses and learners</AlertTitle>
        <AlertDescription>
          Active courses will be marked suspended, earned certificates remain
          valid, and affected learners will unlock a free replacement course plus
          a 95% off certification coupon.
        </AlertDescription>
      </Alert>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_KICK_REASONS.map((preset) => (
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
        <Label htmlFor="kick-provider-reason">Platform Kick Reason</Label>
        <Textarea
          id="kick-provider-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Document the audit violation or trust failure..."
          rows={4}
          autoFocus
        />
        <p className="text-xs text-muted-foreground">
          {isReasonValid
            ? 'Reason documented. Click Kick Provider to move this account to Kicked.'
            : 'A non-empty audit reason is required before kicking a provider.'}
        </p>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="destructive" disabled={!isReasonValid}>
          <RiForbidLine />
          Kick Provider
        </Button>
      </DialogFooter>
    </form>
  )
}

export function KickAdminProviderDialog({
  provider,
  open,
  onOpenChange,
  onConfirmKick,
}: KickAdminProviderDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {provider ? (
          <KickProviderForm
            key={provider.id}
            provider={provider}
            onClose={() => onOpenChange(false)}
            onConfirmKick={onConfirmKick}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
