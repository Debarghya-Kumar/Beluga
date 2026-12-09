import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiBuildingLine,
  RiCheckDoubleLine,
  RiCheckLine,
  RiCloseCircleLine,
  RiCloseLine,
  RiExternalLinkLine,
  RiEyeLine,
  RiGlobalLine,
  RiGovernmentLine,
  RiMapPinLine,
  RiPhoneLine,
  RiRestartLine,
  RiSearchLine,
  RiTimeLine,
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
import {
  computeWaitingDays,
  formatAdminAddress,
} from '@/features/admin/admin-data'
import { PROVIDER_TYPE_LABELS } from '@/features/provider/profile/provider-profile-data'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import { useViewMode } from '@/hooks/useViewMode'
import { getInitials } from '@/lib/utils'
import type { PendingProvider } from '@/types/admin'
import type { ProviderType } from '@/types/common'

type QueueSortOption = 'oldest' | 'newest' | 'name'
type TypeFilterOption = 'ALL' | ProviderType

const SORT_LABELS: Record<QueueSortOption, string> = {
  oldest: 'Longest Waiting First',
  newest: 'Newest Submitted',
  name: 'Organization Name (A-Z)',
}

const TYPE_FILTER_LABELS: Record<TypeFilterOption, string> = {
  ALL: 'All Provider Types',
  PRIVATE: 'Private Institutions',
  GOVERNMENT: 'Government Institutes',
}

interface PendingProvidersSectionProps {
  pendingProviders: PendingProvider[]
  onInspect: (provider: PendingProvider) => void
  onApprove: (provider: PendingProvider) => void
  onReject: (provider: PendingProvider) => void
  onOpenHistoryTab: () => void
  onResetDemoQueue: () => void
}

export function PendingProvidersSection({
  pendingProviders,
  onInspect,
  onApprove,
  onReject,
  onOpenHistoryTab,
  onResetDemoQueue,
}: PendingProvidersSectionProps) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilterOption>('ALL')
  const [sortBy, setSortBy] = useState<QueueSortOption>('oldest')
  const [viewMode, setViewMode] = useViewMode(
    'admin-pending-review-queue',
    'grid',
  )

  const filteredProviders = useMemo(() => {
    const query = search.trim().toLowerCase()

    return pendingProviders
      .filter((provider) => {
        if (typeFilter !== 'ALL' && provider.providerType !== typeFilter) {
          return false
        }
        if (!query) return true
        const haystack = [
          provider.id,
          provider.name,
          provider.ownerName,
          provider.websiteUrl,
          provider.primaryPhone,
          provider.address.city,
          provider.address.district,
          provider.address.state,
          provider.address.pincode,
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(query)
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') {
          return a.submittedAt.localeCompare(b.submittedAt)
        }
        if (sortBy === 'newest') {
          return b.submittedAt.localeCompare(a.submittedAt)
        }
        return a.name.localeCompare(b.name)
      })
  }, [pendingProviders, search, sortBy, typeFilter])

  const hasActiveFilters = search.trim().length > 0 || typeFilter !== 'ALL'

  const clearFilters = () => {
    setSearch('')
    setTypeFilter('ALL')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RiTimeLine className="size-4 text-primary" />
              Pending Course Providers ({filteredProviders.length})
            </CardTitle>
            <CardDescription>
              Verify organization details, contacts, and addresses before
              approving login access
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) setSortBy(value as QueueSortOption)
              }}
            >
              <SelectTrigger
                className="w-full sm:w-48"
                aria-label="Sort pending providers"
              >
                <SelectValue>
                  {(value: string | null) =>
                    SORT_LABELS[(value as QueueSortOption) ?? 'oldest'] ??
                    SORT_LABELS.oldest
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sort Queue</SelectLabel>
                  <SelectItem value="oldest">Longest Waiting First</SelectItem>
                  <SelectItem value="newest">Newest Submitted</SelectItem>
                  <SelectItem value="name">Organization Name (A-Z)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch pending review layout"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-2.5 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
          <div className="relative md:col-span-7">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by institution name, owner, ID, city, state, or website..."
              aria-label="Search pending providers"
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

          <div className="flex items-center gap-2 md:col-span-5">
            <Select
              value={typeFilter}
              onValueChange={(value) => {
                if (value) setTypeFilter(value as TypeFilterOption)
              }}
            >
              <SelectTrigger
                className="w-full"
                aria-label="Filter by provider type"
              >
                <SelectValue>
                  {(value: string | null) =>
                    TYPE_FILTER_LABELS[(value as TypeFilterOption) ?? 'ALL'] ??
                    TYPE_FILTER_LABELS.ALL
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Provider Category</SelectLabel>
                  <SelectItem value="ALL">All Provider Types</SelectItem>
                  <SelectItem value="PRIVATE">Private Institutions</SelectItem>
                  <SelectItem value="GOVERNMENT">
                    Government Institutes
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            {hasActiveFilters ? (
              <ActionTooltip label="Clear active filters">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={clearFilters}
                >
                  Clear
                </Button>
              </ActionTooltip>
            ) : null}
          </div>
        </div>

        {pendingProviders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed p-10 text-center">
            <RiCheckDoubleLine className="size-7 text-primary" />
            <p className="text-sm font-semibold text-foreground">
              All pending provider applications reviewed
            </p>
            <p className="max-w-md text-xs text-muted-foreground">
              Every queued registration has been approved or declined. Inspect
              past decisions in Review Log or restore sample applications for
              walkthroughs.
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={onOpenHistoryTab}
              >
                Open Review Log
              </Button>
              <Button
                type="button"
                size="xs"
                variant="secondary"
                onClick={onResetDemoQueue}
              >
                <RiRestartLine />
                Restore Sample Queue
              </Button>
            </div>
          </div>
        ) : filteredProviders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">
              No pending providers match your filters
            </p>
            <p className="text-xs text-muted-foreground">
              Try adjusting your search keywords or provider type filter.
            </p>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={clearFilters}
            >
              Reset Filters
            </Button>
          </div>
        ) : viewMode === 'list' ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Type &amp; Submitted</TableHead>
                  <TableHead>Owner &amp; Location</TableHead>
                  <TableHead>Website</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProviders.map((provider) => {
                  const waitingDays = computeWaitingDays(provider.submittedAt)
                  const safeWebsite = isSafeHttpUrl(provider.websiteUrl)

                  return (
                    <TableRow key={provider.id}>
                      <TableCell className="max-w-xs whitespace-normal">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-8 shrink-0">
                            <AvatarFallback className="text-xs">
                              {getInitials(provider.name, 'PR')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground">
                              {provider.name}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                              <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                              >
                                {provider.id}
                              </Badge>
                              <Badge
                                variant={
                                  waitingDays >= 4 ? 'destructive' : 'secondary'
                                }
                                className="text-[10px] tabular-nums"
                              >
                                {waitingDays === 0
                                  ? 'Today'
                                  : `${waitingDays}d ago`}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <Badge
                          variant={
                            provider.providerType === 'GOVERNMENT'
                              ? 'secondary'
                              : 'outline'
                          }
                          className="text-[10px]"
                        >
                          {provider.providerType === 'GOVERNMENT' ? (
                            <RiGovernmentLine />
                          ) : (
                            <RiBuildingLine />
                          )}
                          {PROVIDER_TYPE_LABELS[provider.providerType]}
                        </Badge>
                        <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                          {provider.submittedAt}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs whitespace-normal text-xs text-muted-foreground">
                        <div className="font-medium text-foreground">
                          {provider.ownerName}
                        </div>
                        <div className="tabular-nums">
                          {provider.primaryPhone}
                        </div>
                        <div className="line-clamp-1">
                          {formatAdminAddress(provider.address)}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-44 whitespace-normal text-xs">
                        {safeWebsite ? (
                          <a
                            href={provider.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center gap-1 text-primary hover:underline"
                          >
                            <span className="truncate">
                              {provider.websiteUrl}
                            </span>
                            <RiExternalLinkLine className="size-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="truncate text-muted-foreground">
                            {provider.websiteUrl}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => onInspect(provider)}
                          >
                            <RiEyeLine />
                            Inspect
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => onReject(provider)}
                          >
                            <RiCloseCircleLine />
                            Reject
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            onClick={() => onApprove(provider)}
                          >
                            <RiCheckLine />
                            Approve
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
              {filteredProviders.map((provider) => {
                const waitingDays = computeWaitingDays(provider.submittedAt)
                const safeWebsite = isSafeHttpUrl(provider.websiteUrl)

                return (
                  <InteractiveCardFrame
                    key={provider.id}
                    className="flex flex-col justify-between gap-3.5 rounded-lg border bg-card p-4"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar className="size-9 shrink-0">
                            <AvatarFallback className="text-xs">
                              {getInitials(provider.name, 'PR')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-sm font-semibold text-foreground">
                                {provider.name}
                              </span>
                              <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                              >
                                {provider.id}
                              </Badge>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                              <Badge
                                variant={
                                  provider.providerType === 'GOVERNMENT'
                                    ? 'secondary'
                                    : 'outline'
                                }
                                className="text-[10px]"
                              >
                                {provider.providerType === 'GOVERNMENT' ? (
                                  <RiGovernmentLine />
                                ) : (
                                  <RiBuildingLine />
                                )}
                                {PROVIDER_TYPE_LABELS[provider.providerType]}
                              </Badge>
                              <span className="tabular-nums">
                                Submitted {provider.submittedAt}
                              </span>
                            </div>
                          </div>
                        </div>

                        <Badge
                          variant={waitingDays >= 4 ? 'destructive' : 'secondary'}
                          className="shrink-0 text-[10px] tabular-nums"
                        >
                          {waitingDays === 0 ? 'Today' : `${waitingDays}d ago`}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 text-xs text-muted-foreground sm:grid-cols-2">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <RiUserLine className="size-3.5 shrink-0 text-primary" />
                          <span className="truncate text-foreground">
                            {provider.ownerName}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 truncate tabular-nums">
                          <RiPhoneLine className="size-3.5 shrink-0" />
                          <span className="truncate">
                            {provider.primaryPhone}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 truncate sm:col-span-2">
                          <RiGlobalLine className="size-3.5 shrink-0" />
                          {safeWebsite ? (
                            <a
                              href={provider.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-w-0 items-center gap-1 text-primary hover:underline"
                            >
                              <span className="truncate">
                                {provider.websiteUrl}
                              </span>
                              <RiExternalLinkLine className="size-3 shrink-0" />
                            </a>
                          ) : (
                            <span className="truncate">
                              {provider.websiteUrl}
                            </span>
                          )}
                        </span>
                        <span className="inline-flex items-start gap-1.5 sm:col-span-2">
                          <RiMapPinLine className="mt-0.5 size-3.5 shrink-0" />
                          <span className="line-clamp-1">
                            {formatAdminAddress(provider.address)}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => onInspect(provider)}
                      >
                        <RiEyeLine />
                        Inspect
                      </Button>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => onReject(provider)}
                        >
                          <RiCloseCircleLine />
                          Reject
                        </Button>
                        <Button
                          type="button"
                          size="xs"
                          onClick={() => onApprove(provider)}
                        >
                          <RiCheckLine />
                          Approve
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
