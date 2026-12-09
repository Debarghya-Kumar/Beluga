import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiBookOpenLine,
  RiBuildingLine,
  RiCloseLine,
  RiExternalLinkLine,
  RiEyeLine,
  RiForbidLine,
  RiGlobalLine,
  RiGovernmentLine,
  RiMapPinLine,
  RiPhoneLine,
  RiRestartLine,
  RiSearchLine,
  RiStarFill,
  RiUserFollowLine,
  RiUserLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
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
import type { AdminProviderRecord } from '@/features/admin/admin-data'
import { PROVIDER_TYPE_LABELS } from '@/features/provider/profile/provider-profile-data'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import { useViewMode } from '@/hooks/useViewMode'
import { getInitials } from '@/lib/utils'
import { ROUTES } from '@/routes/paths'
import type { ProviderType } from '@/types/common'

type ProviderSortOption = 'students' | 'rating' | 'courses' | 'joined' | 'name'
type ProviderTypeFilter = 'ALL' | ProviderType

const SORT_LABELS: Record<ProviderSortOption, string> = {
  students: 'Most Enlisted Learners',
  rating: 'Highest Rated',
  courses: 'Most Running Courses',
  joined: 'Newest Verified',
  name: 'Organization Name (A-Z)',
}

const TYPE_FILTER_LABELS: Record<ProviderTypeFilter, string> = {
  ALL: 'All Provider Types',
  PRIVATE: 'Private Institutions',
  GOVERNMENT: 'Government Institutes',
}

interface AdminProvidersSectionProps {
  providers: AdminProviderRecord[]
  onInspectProvider: (provider: AdminProviderRecord) => void
  onKickProvider: (provider: AdminProviderRecord) => void
  onRestoreDemoProviders: () => void
}

export function AdminProvidersSection({
  providers,
  onInspectProvider,
  onKickProvider,
  onRestoreDemoProviders,
}: AdminProvidersSectionProps) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<ProviderTypeFilter>('ALL')
  const [sortBy, setSortBy] = useState<ProviderSortOption>('students')
  const [viewMode, setViewMode] = useViewMode(
    'admin-course-providers-view',
    'grid',
  )

  const filteredProviders = useMemo(() => {
    const query = search.trim().toLowerCase()

    return providers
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
        if (sortBy === 'students') {
          if (b.enlistedStudentsCount !== a.enlistedStudentsCount) {
            return b.enlistedStudentsCount - a.enlistedStudentsCount
          }
          return b.avgRating - a.avgRating
        }
        if (sortBy === 'rating') {
          if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating
          return b.runningCoursesCount - a.runningCoursesCount
        }
        if (sortBy === 'courses') {
          if (b.runningCoursesCount !== a.runningCoursesCount) {
            return b.runningCoursesCount - a.runningCoursesCount
          }
          return b.enlistedStudentsCount - a.enlistedStudentsCount
        }
        if (sortBy === 'joined') {
          return b.joinedAt.localeCompare(a.joinedAt)
        }
        return a.name.localeCompare(b.name)
      })
  }, [providers, search, sortBy, typeFilter])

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
              <RiBuildingLine className="size-4 text-primary" />
              Course Providers ({filteredProviders.length})
            </CardTitle>
            <CardDescription>
              Inspect verified provider details, running vs. discontinued
              courses, average ratings, and moderation status
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) setSortBy(value as ProviderSortOption)
              }}
            >
              <SelectTrigger
                className="w-full sm:w-52"
                aria-label="Sort course providers"
              >
                <SelectValue>
                  {(value: string | null) =>
                    SORT_LABELS[(value as ProviderSortOption) ?? 'students'] ??
                    SORT_LABELS.students
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sort Providers</SelectLabel>
                  <SelectItem value="students">
                    Most Enlisted Learners
                  </SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="courses">Most Running Courses</SelectItem>
                  <SelectItem value="joined">Newest Verified</SelectItem>
                  <SelectItem value="name">Organization Name (A-Z)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch course providers layout"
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
              placeholder="Search by provider name, owner, ID, city, state, or website..."
              aria-label="Search course providers"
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
                if (value) setTypeFilter(value as ProviderTypeFilter)
              }}
            >
              <SelectTrigger
                className="w-full"
                aria-label="Filter by provider type"
              >
                <SelectValue>
                  {(value: string | null) =>
                    TYPE_FILTER_LABELS[
                      (value as ProviderTypeFilter) ?? 'ALL'
                    ] ?? TYPE_FILTER_LABELS.ALL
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

        {providers.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed p-10 text-center">
            <RiBuildingLine className="size-7 text-muted-foreground" />
            <p className="text-sm font-semibold text-foreground">
              No active course providers right now
            </p>
            <p className="max-w-md text-xs text-muted-foreground">
              Approve new provider registrations in Pending Review, inspect
              removed accounts in Kicked, or restore the sample directory.
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              <Link
                to={ROUTES.admin.pendingReview}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
              >
                Open Pending Review
              </Link>
              <Button
                type="button"
                size="xs"
                variant="secondary"
                onClick={onRestoreDemoProviders}
              >
                <RiRestartLine />
                Restore Sample Providers
              </Button>
            </div>
          </div>
        ) : filteredProviders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">
              No course providers match your filters
            </p>
            <p className="text-xs text-muted-foreground">
              Try clearing your search keywords or provider type filter.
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
                  <TableHead>Organization</TableHead>
                  <TableHead>Owner &amp; Contact</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Courses</TableHead>
                  <TableHead>Learners</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProviders.map((provider) => {
                  const safeWebsite = isSafeHttpUrl(provider.websiteUrl)

                  return (
                    <TableRow key={provider.id}>
                      <TableCell className="whitespace-normal">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-8 shrink-0">
                            <AvatarFallback className="text-xs">
                              {getInitials(provider.name, 'PR')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-foreground">
                                {provider.name}
                              </span>
                              <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                              >
                                {provider.id}
                              </Badge>
                            </div>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {provider.address.city}, {provider.address.state}{' '}
                              · Joined {provider.joinedAt}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-normal text-xs">
                        <div className="font-medium text-foreground">
                          {provider.ownerName}
                        </div>
                        <div className="text-muted-foreground tabular-nums">
                          {provider.primaryPhone}
                        </div>
                        {safeWebsite ? (
                          <a
                            href={provider.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            <span className="max-w-44 truncate">
                              {provider.websiteUrl}
                            </span>
                            <RiExternalLinkLine className="size-3 shrink-0" />
                          </a>
                        ) : null}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={
                            provider.providerType === 'GOVERNMENT'
                              ? 'secondary'
                              : 'outline'
                          }
                          className="text-[10px]"
                        >
                          {PROVIDER_TYPE_LABELS[provider.providerType]}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums">
                          <RiStarFill className="size-3.5 text-amber-500" />
                          {provider.avgRating > 0
                            ? provider.avgRating.toFixed(1)
                            : 'New'}
                        </span>
                      </TableCell>

                      <TableCell className="text-xs tabular-nums">
                        <div className="font-medium text-foreground">
                          {provider.runningCoursesCount} running
                        </div>
                        <div className="text-muted-foreground">
                          {provider.discontinuedCoursesCount} closed
                        </div>
                      </TableCell>

                      <TableCell className="text-xs font-medium tabular-nums">
                        {provider.enlistedStudentsCount}
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => onInspectProvider(provider)}
                          >
                            <RiEyeLine />
                            Inspect
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => onKickProvider(provider)}
                          >
                            <RiForbidLine />
                            Kick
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
                const safeWebsite = isSafeHttpUrl(provider.websiteUrl)

                return (
                  <InteractiveCardFrame
                    key={provider.id}
                    className="flex flex-col justify-between gap-3.5 rounded-lg border bg-card p-4"
                  >
                    <div className="flex flex-col gap-3">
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
                                Joined {provider.joinedAt}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div
                          className="inline-flex shrink-0 items-center gap-1 rounded-md border bg-muted/40 px-2 py-1 text-xs font-semibold tabular-nums"
                          aria-label={`Average rating ${provider.avgRating > 0 ? provider.avgRating.toFixed(1) : 'New'}`}
                        >
                          <RiStarFill className="size-3.5 text-amber-500" />
                          <span>
                            {provider.avgRating > 0
                              ? provider.avgRating.toFixed(1)
                              : 'New'}
                          </span>
                        </div>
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
                        <span className="inline-flex items-center gap-1.5 truncate sm:col-span-2">
                          <RiMapPinLine className="size-3.5 shrink-0" />
                          <span className="truncate">
                            {provider.address.city}, {provider.address.district}
                            , {provider.address.state}
                          </span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Badge variant="secondary" className="tabular-nums">
                          <RiBookOpenLine />
                          {provider.runningCoursesCount} running
                        </Badge>
                        <Badge variant="outline" className="tabular-nums">
                          {provider.discontinuedCoursesCount} discontinued
                        </Badge>
                        <Badge variant="outline" className="tabular-nums">
                          <RiUserFollowLine />
                          {provider.enlistedStudentsCount} learners
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => onInspectProvider(provider)}
                      >
                        <RiEyeLine />
                        Inspect &amp; Courses
                      </Button>

                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => onKickProvider(provider)}
                      >
                        <RiForbidLine />
                        Kick Provider
                      </Button>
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
