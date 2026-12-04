import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiBuildingLine,
  RiCheckDoubleLine,
  RiCloseCircleLine,
  RiCloseLine,
  RiEyeLine,
  RiGovernmentLine,
  RiMapPinLine,
  RiRestartLine,
  RiSearchLine,
  RiUserLine,
} from '@remixicon/react'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatAdminAddress } from '@/features/admin/admin-data'
import { PROVIDER_TYPE_LABELS } from '@/features/provider/profile/provider-profile-data'
import { useViewMode } from '@/hooks/useViewMode'
import { getInitials } from '@/lib/utils'
import type {
  PendingReviewDecisionRecord,
  PendingReviewOutcome,
} from '@/types/admin'

type OutcomeFilter = 'ALL' | PendingReviewOutcome

const OUTCOME_FILTER_LABELS: Record<OutcomeFilter, string> = {
  ALL: 'All Decisions',
  APPROVED: 'Approved Only',
  REJECTED: 'Rejected Only',
}

interface PendingReviewHistorySectionProps {
  decisions: PendingReviewDecisionRecord[]
  onInspectDecision: (decision: PendingReviewDecisionRecord) => void
  onReopenRejected: (decision: PendingReviewDecisionRecord) => void
}

export function PendingReviewHistorySection({
  decisions,
  onInspectDecision,
  onReopenRejected,
}: PendingReviewHistorySectionProps) {
  const [search, setSearch] = useState('')
  const [outcomeFilter, setOutcomeFilter] = useState<OutcomeFilter>('ALL')
  const [viewMode, setViewMode] = useViewMode('admin-pending-history', 'list')

  const filteredDecisions = useMemo(() => {
    const query = search.trim().toLowerCase()

    return [...decisions]
      .filter((entry) => {
        if (outcomeFilter !== 'ALL' && entry.outcome !== outcomeFilter) {
          return false
        }
        if (!query) return true
        const haystack = [
          entry.provider.id,
          entry.provider.name,
          entry.provider.ownerName,
          entry.provider.address.city,
          entry.provider.address.state,
          entry.reason ?? '',
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(query)
      })
      .sort((a, b) => b.reviewedAt.localeCompare(a.reviewedAt))
  }, [decisions, outcomeFilter, search])

  const hasActiveFilters = search.trim().length > 0 || outcomeFilter !== 'ALL'

  const clearFilters = () => {
    setSearch('')
    setOutcomeFilter('ALL')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RiCheckDoubleLine className="size-4 text-primary" />
              Review Decisions Log ({filteredDecisions.length})
            </CardTitle>
            <CardDescription>
              Audit history of approved course providers and declined
              registrations with documented reasons
            </CardDescription>
          </div>
          <ViewModeToggle
            value={viewMode}
            onChange={setViewMode}
            ariaLabel="Switch review history layout"
          />
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-2.5 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search past decisions by organization, owner, ID, city, or rejection reason..."
              aria-label="Search review history"
              className="pl-8 pr-8"
            />
            {search ? (
              <ActionTooltip label="Clear search query">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <RiCloseLine />
                </Button>
              </ActionTooltip>
            ) : null}
          </div>

          <div className="flex items-center gap-2 md:col-span-4">
            <Select
              value={outcomeFilter}
              onValueChange={(value) => {
                if (value) setOutcomeFilter(value as OutcomeFilter)
              }}
            >
              <SelectTrigger
                className="w-full"
                aria-label="Filter by decision outcome"
              >
                <SelectValue>
                  {(value: string | null) =>
                    OUTCOME_FILTER_LABELS[(value as OutcomeFilter) ?? 'ALL'] ??
                    OUTCOME_FILTER_LABELS.ALL
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Outcome</SelectLabel>
                  <SelectItem value="ALL">All Decisions</SelectItem>
                  <SelectItem value="APPROVED">Approved Only</SelectItem>
                  <SelectItem value="REJECTED">Rejected Only</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            {hasActiveFilters ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={clearFilters}
              >
                Clear
              </Button>
            ) : null}
          </div>
        </div>

        {filteredDecisions.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">No matching review records</p>
            <p className="text-xs text-muted-foreground">
              {hasActiveFilters
                ? 'Adjust your search or decision filter.'
                : 'Approved and rejected registrations will appear here.'}
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={clearFilters}
              >
                Reset Filters
              </Button>
            ) : null}
          </div>
        ) : viewMode === 'list' ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Owner &amp; Location</TableHead>
                  <TableHead>Outcome</TableHead>
                  <TableHead>Timeline</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDecisions.map((entry) => {
                  const isRejected = entry.outcome === 'REJECTED'

                  return (
                    <TableRow
                      key={`${entry.provider.id}-${entry.reviewedAt}-${entry.outcome}`}
                    >
                      <TableCell className="max-w-sm whitespace-normal">
                        <div className="flex items-start gap-2.5">
                          <Avatar className="size-8 shrink-0">
                            <AvatarFallback className="text-xs">
                              {getInitials(entry.provider.name, 'PR')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-foreground">
                                {entry.provider.name}
                              </span>
                              <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                              >
                                {entry.provider.id}
                              </Badge>
                              <Badge
                                variant={
                                  entry.provider.providerType === 'GOVERNMENT'
                                    ? 'secondary'
                                    : 'outline'
                                }
                                className="text-[10px]"
                              >
                                {entry.provider.providerType === 'GOVERNMENT' ? (
                                  <RiGovernmentLine />
                                ) : (
                                  <RiBuildingLine />
                                )}
                                {PROVIDER_TYPE_LABELS[entry.provider.providerType]}
                              </Badge>
                            </div>
                            {isRejected && entry.reason ? (
                              <p className="mt-1 text-xs text-muted-foreground">
                                <span className="font-medium text-destructive">
                                  Reason:{' '}
                                </span>
                                {entry.reason}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs whitespace-normal text-xs text-muted-foreground">
                        <div className="font-medium text-foreground">
                          {entry.provider.ownerName}
                        </div>
                        <div className="line-clamp-1">
                          {formatAdminAddress(entry.provider.address)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={isRejected ? 'destructive' : 'default'}>
                          {isRejected ? (
                            <RiCloseCircleLine />
                          ) : (
                            <RiCheckDoubleLine />
                          )}
                          {isRejected ? 'Rejected' : 'Approved'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        <div>Reviewed {entry.reviewedAt}</div>
                        <div>Submitted {entry.provider.submittedAt}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {isRejected ? (
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              onClick={() => onReopenRejected(entry)}
                            >
                              <RiRestartLine />
                              Move Back to Queue
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => onInspectDecision(entry)}
                          >
                            <RiEyeLine />
                            Inspect Details
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredDecisions.map((entry) => {
                const isRejected = entry.outcome === 'REJECTED'

                return (
                  <InteractiveCardFrame
                    key={`${entry.provider.id}-${entry.reviewedAt}-${entry.outcome}`}
                    className="flex flex-col justify-between gap-3 rounded-lg border bg-card p-4"
                  >
                    <div className="flex flex-col gap-2.5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar className="size-9 shrink-0">
                            <AvatarFallback className="text-xs">
                              {getInitials(entry.provider.name, 'PR')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-sm font-semibold text-foreground">
                                {entry.provider.name}
                              </span>
                              <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                              >
                                {entry.provider.id}
                              </Badge>
                              <Badge
                                variant={
                                  entry.provider.providerType === 'GOVERNMENT'
                                    ? 'secondary'
                                    : 'outline'
                                }
                                className="text-[10px]"
                              >
                                {entry.provider.providerType === 'GOVERNMENT' ? (
                                  <RiGovernmentLine />
                                ) : (
                                  <RiBuildingLine />
                                )}
                                {PROVIDER_TYPE_LABELS[entry.provider.providerType]}
                              </Badge>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <RiUserLine className="size-3.5" />
                                {entry.provider.ownerName}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <RiMapPinLine className="size-3.5" />
                                {formatAdminAddress(entry.provider.address)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <Badge variant={isRejected ? 'destructive' : 'default'}>
                            {isRejected ? (
                              <RiCloseCircleLine />
                            ) : (
                              <RiCheckDoubleLine />
                            )}
                            {isRejected ? 'Rejected' : 'Approved'}
                          </Badge>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            Reviewed {entry.reviewedAt}
                          </span>
                        </div>
                      </div>

                      {isRejected && entry.reason ? (
                        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-foreground">
                          <span className="font-semibold text-destructive">
                            Rejection reason:{' '}
                          </span>
                          <span className="text-muted-foreground">
                            {entry.reason}
                          </span>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-xs text-muted-foreground">
                      <span className="tabular-nums">
                        Submitted {entry.provider.submittedAt}
                      </span>

                      <div className="flex items-center gap-2">
                        {isRejected ? (
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => onReopenRejected(entry)}
                          >
                            <RiRestartLine />
                            Move Back to Queue
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => onInspectDecision(entry)}
                        >
                          <RiEyeLine />
                          Inspect Details
                        </Button>
                      </div>
                    </div>
                  </InteractiveCardFrame>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
