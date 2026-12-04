import { useState } from 'react'
import {
  RiBuildingLine,
  RiCheckLine,
  RiFileCopyLine,
  RiGlobalLine,
  RiMapPinLine,
  RiPhoneLine,
  RiShieldCheckLine,
  RiUserLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { CollapsibleSummarySection } from '@/components/shared/CollapsibleSummarySection'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  PROVIDER_ACCOUNT_EMAIL,
  PROVIDER_ACCOUNT_HANDLE,
  PROVIDER_TYPE_LABELS,
} from '@/features/provider/profile/provider-profile-data'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import { getInitials } from '@/lib/utils'
import type { ProviderProfile } from '@/types/provider'

interface ProviderProfileOverviewCardProps {
  profile: ProviderProfile
  isDirty: boolean
  lastSavedAt: string | null
}

export function ProviderProfileOverviewCard({
  profile,
  isDirty,
  lastSavedAt,
}: ProviderProfileOverviewCardProps) {
  const [copiedId, setCopiedId] = useState(false)
  const websiteSafe = isSafeHttpUrl(profile.websiteUrl.trim())

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(profile.id)
      setCopiedId(true)
      toast.success(`Copied Provider ID "${profile.id}".`)
      setTimeout(() => setCopiedId(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-provider-profile"
      title="Profile Overview"
      summary={`${profile.name.trim() || 'Provider'} · ${PROVIDER_TYPE_LABELS[profile.providerType]} · ${profile.id}`}
    >
      <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <Avatar size="lg" className="size-12 shrink-0">
            <AvatarFallback className="text-sm font-semibold">
              {getInitials(profile.name, 'PR')}
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold">
                {profile.name.trim() || 'Organization Name'}
              </h2>
              <Badge variant="outline">
                {PROVIDER_TYPE_LABELS[profile.providerType]}
              </Badge>
              <span
                className={`text-xs font-medium ${
                  isDirty ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {isDirty
                  ? 'Unsaved edits'
                  : lastSavedAt
                    ? `Saved ${lastSavedAt}`
                    : 'Verified Provider'}
              </span>
            </div>

            <p className="text-xs text-muted-foreground">
              {PROVIDER_ACCOUNT_HANDLE} · {PROVIDER_ACCOUNT_EMAIL}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <RiUserLine className="size-3.5" />
                Owner: {profile.ownerName.trim() || 'Not set'}
              </span>
              <span className="inline-flex items-center gap-1">
                <RiBuildingLine className="size-3.5" />
                {PROVIDER_TYPE_LABELS[profile.providerType]} Provider
              </span>
              {profile.primaryPhone.trim() ? (
                <span className="inline-flex items-center gap-1">
                  <RiPhoneLine className="size-3.5" />
                  {profile.primaryPhone}
                </span>
              ) : null}
              {profile.address.city && profile.address.state ? (
                <span className="inline-flex items-center gap-1">
                  <RiMapPinLine className="size-3.5" />
                  {profile.address.city}, {profile.address.state}
                </span>
              ) : null}
              {websiteSafe ? (
                <a
                  href={profile.websiteUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-foreground underline-offset-4 hover:text-primary hover:underline"
                >
                  <RiGlobalLine className="size-3.5 text-primary" />
                  {profile.websiteUrl.trim()}
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2 sm:flex-col sm:items-end sm:gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <RiShieldCheckLine className="size-3.5 text-primary" />
            <span>Provider ID (Read-Only)</span>
          </div>
          <div className="flex items-center gap-2">
            <code className="font-mono text-xs font-semibold text-foreground">
              {profile.id}
            </code>
            <ActionTooltip label="Copy Provider ID">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={handleCopyId}
                aria-label="Copy Provider ID"
              >
                {copiedId ? <RiCheckLine /> : <RiFileCopyLine />}
              </Button>
            </ActionTooltip>
          </div>
        </div>
      </CardContent>
    </Card>
    </CollapsibleSummarySection>
  )
}
