import { useState } from 'react'
import {
  RiAlertLine,
  RiBuildingLine,
  RiCheckDoubleLine,
  RiCheckLine,
  RiCloseCircleLine,
  RiExternalLinkLine,
  RiGlobalLine,
  RiGovernmentLine,
  RiMapPinLine,
  RiPhoneLine,
  RiShieldCheckLine,
  RiTimeLine,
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
import { Textarea } from '@/components/ui/textarea'
import {
  computeWaitingDays,
  formatAdminAddress,
} from '@/features/admin/admin-data'
import { PROVIDER_TYPE_LABELS } from '@/features/provider/profile/provider-profile-data'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import { getInitials } from '@/lib/utils'
import type {
  PendingProvider,
  PendingReviewDecisionRecord,
} from '@/types/admin'

const QUICK_REJECTION_REASONS: ReadonlyArray<string> = [
  'Submitted website domain could not be verified.',
  'Primary phone verification failed during outreach.',
  'Institution accreditation or government authorization details are incomplete.',
  'Registered address and pincode records could not be confirmed.',
]

interface PendingProviderDetailDialogProps {
  provider: PendingProvider | null
  decision?: PendingReviewDecisionRecord | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onApprove?: (provider: PendingProvider) => void
  onRequestReject?: (provider: PendingProvider) => void
}

export function PendingProviderDetailDialog({
  provider,
  decision = null,
  open,
  onOpenChange,
  onApprove,
  onRequestReject,
}: PendingProviderDetailDialogProps) {
  if (!provider) return null

  const hasSafeWebsite = isSafeHttpUrl(provider.websiteUrl)
  const hasHttpsWebsite = provider.websiteUrl.trim().startsWith('https://')
  const hasValidPincode = /^\d{6}$/.test(provider.address.pincode.trim())
  const waitingDays = computeWaitingDays(provider.submittedAt)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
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
                  <span>Submitted {provider.submittedAt}</span>
                </DialogDescription>
              </div>
            </div>

            {!decision ? (
              <Badge variant="secondary" className="shrink-0 tabular-nums">
                <RiTimeLine />
                {waitingDays === 0 ? 'Today' : `${waitingDays}d waiting`}
              </Badge>
            ) : (
              <Badge
                variant={
                  decision.outcome === 'REJECTED' ? 'destructive' : 'default'
                }
                className="shrink-0"
              >
                {decision.outcome === 'APPROVED' ? 'Approved' : 'Rejected'}
              </Badge>
            )}
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 text-xs">
          {decision ? (
            decision.outcome === 'REJECTED' ? (
              <Alert variant="destructive">
                <RiCloseCircleLine />
                <AlertTitle>
                  Rejected on {decision.reviewedAt}
                </AlertTitle>
                <AlertDescription>
                  {decision.reason ?? 'Rejected during admin audit.'}
                </AlertDescription>
              </Alert>
            ) : (
              <Alert>
                <RiCheckDoubleLine />
                <AlertTitle>
                  Approved on {decision.reviewedAt}
                </AlertTitle>
                <AlertDescription>
                  Provider organization was granted login access and moved to
                  verified Course Providers.
                </AlertDescription>
              </Alert>
            )
          ) : (
            <div className="flex flex-wrap gap-2 rounded-lg border bg-muted/20 p-3">
              <Badge variant={hasHttpsWebsite ? 'secondary' : 'outline'}>
                <RiShieldCheckLine />
                {hasHttpsWebsite ? 'HTTPS Domain' : 'Non-HTTPS Website'}
              </Badge>
              <Badge variant={hasValidPincode ? 'secondary' : 'outline'}>
                <RiShieldCheckLine />
                {hasValidPincode
                  ? `6-Digit Pincode (${provider.address.pincode})`
                  : 'Check Pincode Format'}
              </Badge>
              <Badge variant="secondary">
                <RiPhoneLine />
                {provider.secondaryPhone
                  ? 'Primary + Backup Phone'
                  : 'Primary Phone On File'}
              </Badge>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/25 p-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <RiUserLine className="size-3.5" />
                Owner / Authorized Head
              </span>
              <span className="font-medium text-foreground">
                {provider.ownerName}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <RiGlobalLine className="size-3.5" />
                Official Website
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

          <Separator />

          <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/20 p-3">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <RiMapPinLine className="size-3.5 text-primary" />
              Registered Organization Address
            </span>
            <p className="leading-relaxed text-muted-foreground">
              {formatAdminAddress(provider.address)}
            </p>
            <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
              <span>City: {provider.address.city}</span>
              <span>District: {provider.address.district}</span>
              <span>State: {provider.address.state}</span>
              <span className="tabular-nums">
                Pincode: {provider.address.pincode}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          {!decision && onRequestReject ? (
            <Button
              type="button"
              variant="outline"
              className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive sm:mr-auto"
              onClick={() => {
                onOpenChange(false)
                onRequestReject(provider)
              }}
            >
              <RiCloseCircleLine />
              Reject Application
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>

          {!decision && onApprove ? (
            <Button
              type="button"
              onClick={() => {
                onApprove(provider)
                onOpenChange(false)
              }}
            >
              <RiCheckLine />
              Approve Provider
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface RejectPendingProviderDialogProps {
  provider: PendingProvider | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirmReject: (provider: PendingProvider, reason: string) => void
}

function RejectPendingProviderForm({
  provider,
  onClose,
  onConfirmReject,
}: {
  provider: PendingProvider
  onClose: () => void
  onConfirmReject: (provider: PendingProvider, reason: string) => void
}) {
  const [reason, setReason] = useState('')
  const trimmedReason = reason.trim()
  const isReasonValid = trimmedReason.length > 0

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!isReasonValid) return
    onConfirmReject(provider, trimmedReason)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <RiAlertLine className="size-4 text-destructive" />
          Reject Provider Registration
        </DialogTitle>
        <DialogDescription>
          Provide a required audit reason for declining {provider.name} (
          {provider.id}). Rejected accounts stay blocked from course provider
          login.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_REJECTION_REASONS.map((preset) => (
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
        <Label htmlFor="reject-provider-reason">Rejection Reason</Label>
        <Textarea
          id="reject-provider-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Explain why the provider registration was declined..."
          rows={4}
          autoFocus
        />
        <p className="text-xs text-muted-foreground">
          {isReasonValid
            ? 'Rejection reason recorded. Click Reject Provider to confirm.'
            : 'A non-empty rejection reason is required before rejecting.'}
        </p>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="destructive" disabled={!isReasonValid}>
          <RiCloseCircleLine />
          Reject Provider
        </Button>
      </DialogFooter>
    </form>
  )
}

export function RejectPendingProviderDialog({
  provider,
  open,
  onOpenChange,
  onConfirmReject,
}: RejectPendingProviderDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {provider ? (
          <RejectPendingProviderForm
            key={provider.id}
            provider={provider}
            onClose={() => onOpenChange(false)}
            onConfirmReject={onConfirmReject}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
