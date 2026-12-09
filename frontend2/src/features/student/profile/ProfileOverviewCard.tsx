import { useState } from 'react'
import {
  RiBriefcaseLine,
  RiCheckLine,
  RiFileCopyLine,
  RiGraduationCapLine,
  RiMapPinLine,
  RiShieldCheckLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { CollapsibleSummarySection } from '@/components/shared/CollapsibleSummarySection'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  QUALIFICATION_LABELS,
  STUDENT_ACCOUNT_EMAIL,
  calculateAge,
} from '@/features/student/profile/student-profile-data'
import { getInitials } from '@/lib/utils'
import type { StudentProfile } from '@/types/student'

interface ProfileOverviewCardProps {
  profile: StudentProfile
  isDirty: boolean
  lastSavedAt: string | null
}

export function ProfileOverviewCard({
  profile,
  isDirty,
  lastSavedAt,
}: ProfileOverviewCardProps) {
  const [copiedId, setCopiedId] = useState(false)
  const age = calculateAge(profile.dateOfBirth)
  const primaryEducation = profile.educations[0]

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(profile.id)
      setCopiedId(true)
      toast.success(`Copied Student ID "${profile.id}".`)
      setTimeout(() => setCopiedId(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-student-profile"
      title="Profile Overview"
      summary={`${profile.name.trim() || 'Student'} · ${profile.id}`}
    >
      <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <Avatar size="lg" className="size-12 shrink-0">
            <AvatarFallback className="text-sm font-semibold">
              {getInitials(profile.name)}
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold">
                {profile.name.trim() || 'Student Name'}
              </h2>
              <span
                className={`text-xs font-medium ${
                  isDirty ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {isDirty
                  ? 'Unsaved edits'
                  : lastSavedAt
                    ? `Saved ${lastSavedAt}`
                    : 'Active Student'}
              </span>
            </div>

            <p className="text-xs text-muted-foreground">
              {STUDENT_ACCOUNT_EMAIL}
              {age !== null ? `, ${age} yrs` : ''}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <RiGraduationCapLine className="size-3.5" />
                {QUALIFICATION_LABELS[
                  primaryEducation?.qualification ?? profile.lastQualification
                ]}
                {primaryEducation?.fieldOfStudy
                  ? `, ${primaryEducation.fieldOfStudy}`
                  : ''}
              </span>
              <span className="inline-flex items-center gap-1">
                <RiBriefcaseLine className="size-3.5" />
                {profile.employmentStatus}
                {profile.employer ? ` at ${profile.employer}` : ''}
              </span>
              {profile.presentAddress.city && profile.presentAddress.state ? (
                <span className="inline-flex items-center gap-1">
                  <RiMapPinLine className="size-3.5" />
                  {profile.presentAddress.city}, {profile.presentAddress.state}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2 sm:flex-col sm:items-end sm:gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <RiShieldCheckLine className="size-3.5 text-primary" />
            <span>Student ID (Read-Only)</span>
          </div>
          <div className="flex items-center gap-2">
            <code className="font-mono text-xs font-semibold text-foreground">
              {profile.id}
            </code>
            <ActionTooltip label="Copy Student ID">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={handleCopyId}
              >
                {copiedId ? <RiCheckLine /> : <RiFileCopyLine />}
                {copiedId ? 'Copied' : 'Copy'}
              </Button>
            </ActionTooltip>
          </div>
        </div>
      </CardContent>
    </Card>
    </CollapsibleSummarySection>
  )
}
