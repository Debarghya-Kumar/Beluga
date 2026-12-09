import {
  RiBuildingLine,
  RiCheckDoubleLine,
  RiCloseCircleLine,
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
import { computeWaitingDays } from '@/features/admin/admin-data'
import type {
  PendingProvider,
  PendingReviewDecisionRecord,
} from '@/types/admin'

interface PendingReviewSummaryCardsProps {
  pendingProviders: PendingProvider[]
  decisions: PendingReviewDecisionRecord[]
}

export function PendingReviewSummaryCards({
  pendingProviders,
  decisions,
}: PendingReviewSummaryCardsProps) {
  const govPendingCount = pendingProviders.filter(
    (p) => p.providerType === 'GOVERNMENT',
  ).length
  const privatePendingCount = pendingProviders.length - govPendingCount

  const oldestPending = pendingProviders.reduce<{
    provider: PendingProvider | null
    days: number
  }>(
    (acc, provider) => {
      const days = computeWaitingDays(provider.submittedAt)
      if (!acc.provider || days > acc.days) {
        return { provider, days }
      }
      return acc
    },
    { provider: null, days: 0 },
  )

  const approvedCount = decisions.filter((d) => d.outcome === 'APPROVED').length
  const rejectedCount = decisions.filter((d) => d.outcome === 'REJECTED').length

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-admin-pending-review"
      title="Pending Review Summary"
      summary={`${pendingProviders.length} awaiting audit · ${approvedCount} approved · ${rejectedCount} rejected`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Awaiting Review
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {pendingProviders.length}
              </CardTitle>
              <CardAction>
                <RiBuildingLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {privatePendingCount} private · {govPendingCount} government
              </div>
              <div className="text-muted-foreground">
                Course providers blocked from login until verified
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Longest Waiting
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {oldestPending.provider
                  ? oldestPending.days === 0
                    ? 'Today'
                    : `${oldestPending.days}d`
                  : '0d'}
              </CardTitle>
              <CardAction>
                <RiTimeLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {oldestPending.provider
                  ? oldestPending.provider.name
                  : 'Queue cleared'}
              </div>
              <div className="text-muted-foreground">
                {oldestPending.provider
                  ? `Submitted on ${oldestPending.provider.submittedAt}`
                  : 'No applications waiting in queue'}
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Approved Applications
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {approvedCount}
              </CardTitle>
              <CardAction>
                <RiCheckDoubleLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Active login access granted
              </div>
              <div className="text-muted-foreground">
                Added directly to verified Course Providers
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Rejected Applications
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {rejectedCount}
              </CardTitle>
              <CardAction>
                <RiCloseCircleLine className="size-4 text-destructive" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Logged with audit reason
              </div>
              <div className="text-muted-foreground">
                Blocked until re-queued for verification
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>
      </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
