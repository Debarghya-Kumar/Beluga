import {
  RiAlertLine,
  RiBuildingLine,
  RiCalendarLine,
  RiExternalLinkLine,
  RiForbidLine,
  RiGlobalLine,
  RiGraduationCapLine,
  RiMapPinLine,
  RiPhoneLine,
  RiRestartLine,
  RiShieldUserLine,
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
import { Separator } from '@/components/ui/separator'
import { formatAdminAddress } from '@/features/admin/admin-data'
import { PROVIDER_TYPE_LABELS } from '@/features/provider/profile/provider-profile-data'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import { QUALIFICATION_LABELS } from '@/features/student/profile/student-profile-data'
import { getInitials } from '@/lib/utils'
import type { KickedProviderRecord, KickedStudentRecord } from '@/types/admin'

export type UnifiedKickedEntry =
  | {
      kind: 'provider'
      id: string
      name: string
      subline: string
      removedAt: string
      removedByAdminId?: string
      reason: string
      raw: KickedProviderRecord
    }
  | {
      kind: 'student'
      id: string
      name: string
      subline: string
      removedAt: string
      removedByAdminId?: string
      reason: string
      raw: KickedStudentRecord
    }

interface KickedRecordDetailDialogProps {
  entry: UnifiedKickedEntry | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onRequestRestore: (entry: UnifiedKickedEntry) => void
}

export function KickedRecordDetailDialog({
  entry,
  open,
  onOpenChange,
  onRequestRestore,
}: KickedRecordDetailDialogProps) {
  if (!entry) return null

  const providerSnap =
    entry.kind === 'provider' ? entry.raw.providerSnapshot : undefined
  const studentSnap =
    entry.kind === 'student' ? entry.raw.studentSnapshot : undefined

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 pr-6">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar className="size-10 shrink-0">
                <AvatarFallback>
                  {getInitials(
                    entry.name,
                    entry.kind === 'provider' ? 'PR' : 'ST',
                  )}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <DialogTitle className="flex flex-wrap items-center gap-2">
                  <span>{entry.name}</span>
                  <Badge variant="outline" className="font-mono text-xs">
                    {entry.id}
                  </Badge>
                </DialogTitle>
                <DialogDescription className="mt-1 flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      entry.kind === 'provider' ? 'destructive' : 'secondary'
                    }
                  >
                    {entry.kind === 'provider' ? (
                      <RiBuildingLine />
                    ) : (
                      <RiGraduationCapLine />
                    )}
                    {entry.kind === 'provider'
                      ? 'Course Provider'
                      : 'Student Account'}
                  </Badge>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <RiCalendarLine className="size-3.5" />
                    Removed {entry.removedAt}
                  </span>
                </DialogDescription>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 text-xs">
          <Alert variant="destructive">
            <RiForbidLine />
            <AlertTitle className="flex flex-wrap items-center gap-2">
              <span>Platform Kick Reason</span>
              {entry.removedByAdminId ? (
                <Badge variant="outline" className="font-mono text-[10px]">
                  <RiShieldUserLine />
                  {entry.removedByAdminId}
                </Badge>
              ) : null}
            </AlertTitle>
            <AlertDescription>{entry.reason}</AlertDescription>
          </Alert>

          {providerSnap ? (
            <>
              <Separator />
              <div className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/25 p-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <RiUserLine className="size-3.5" />
                    Owner / Principal
                  </span>
                  <span className="font-medium text-foreground">
                    {providerSnap.ownerName}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <RiBuildingLine className="size-3.5" />
                    Organization Type
                  </span>
                  <span className="font-medium text-foreground">
                    {PROVIDER_TYPE_LABELS[providerSnap.providerType]} · Joined{' '}
                    {providerSnap.joinedAt}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <RiPhoneLine className="size-3.5" />
                    Primary Phone
                  </span>
                  <span className="font-medium text-foreground tabular-nums">
                    {providerSnap.primaryPhone}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <RiGlobalLine className="size-3.5" />
                    Website
                  </span>
                  {isSafeHttpUrl(providerSnap.websiteUrl) ? (
                    <a
                      href={providerSnap.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit items-center gap-1 font-medium text-primary hover:underline"
                    >
                      <span className="truncate">
                        {providerSnap.websiteUrl}
                      </span>
                      <RiExternalLinkLine className="size-3 shrink-0" />
                    </a>
                  ) : (
                    <span className="font-medium text-foreground">
                      {providerSnap.websiteUrl}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <RiMapPinLine className="size-3.5" />
                    Registered Address
                  </span>
                  <span className="text-foreground">
                    {formatAdminAddress(providerSnap.address)}
                  </span>
                </div>
              </div>
            </>
          ) : null}

          {studentSnap ? (
            <>
              <Separator />
              <div className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/25 p-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">
                    Role &amp; Employment
                  </span>
                  <span className="font-medium text-foreground">
                    {studentSnap.currentRole} ({studentSnap.employmentStatus}
                    {studentSnap.employer ? ` · ${studentSnap.employer}` : ''})
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">
                    Latest Qualification
                  </span>
                  <span className="font-medium text-foreground">
                    {QUALIFICATION_LABELS[studentSnap.lastQualification]}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <RiPhoneLine className="size-3.5" />
                    Primary Phone
                  </span>
                  <span className="font-medium text-foreground tabular-nums">
                    {studentSnap.primaryPhone}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">Account Dates</span>
                  <span className="font-medium text-foreground tabular-nums">
                    Created {studentSnap.createdAt} · Updated{' '}
                    {studentSnap.updatedAt}
                  </span>
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <RiMapPinLine className="size-3.5" />
                    Present Address
                  </span>
                  <span className="text-foreground">
                    {formatAdminAddress(studentSnap.presentAddress)}
                  </span>
                </div>
              </div>
            </>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            type="button"
            onClick={() => {
              onOpenChange(false)
              onRequestRestore(entry)
            }}
          >
            <RiRestartLine />
            Restore Account
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface RestoreKickedDialogProps {
  entry: UnifiedKickedEntry | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirmRestore: (entry: UnifiedKickedEntry) => void
}

export function RestoreKickedDialog({
  entry,
  open,
  onOpenChange,
  onConfirmRestore,
}: RestoreKickedDialogProps) {
  if (!entry) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RiRestartLine className="size-4 text-primary" />
            Restore {entry.kind === 'provider' ? 'Course Provider' : 'Student'}
            ?
          </DialogTitle>
          <DialogDescription>
            Restoring {entry.name} ({entry.id}) removes the platform kick status
            and moves the account back to active{' '}
            {entry.kind === 'provider' ? 'Course Providers' : 'Students'}.
          </DialogDescription>
        </DialogHeader>

        <Alert>
          <RiAlertLine />
          <AlertTitle>Previous removal reason</AlertTitle>
          <AlertDescription>{entry.reason}</AlertDescription>
        </Alert>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => {
              onConfirmRestore(entry)
              onOpenChange(false)
            }}
          >
            <RiRestartLine />
            Restore Account
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
