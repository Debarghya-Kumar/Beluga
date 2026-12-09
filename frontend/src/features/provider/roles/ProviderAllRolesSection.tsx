import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiAlertLine,
  RiArrowRightLine,
  RiBriefcaseLine,
  RiCheckLine,
  RiCloseLine,
  RiSearchLine,
} from '@remixicon/react'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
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
import type { ProviderEvaluatedRole } from '@/features/provider/roles/provider-roles-data'
import {
  EXPERIENCE_LABELS,
  PAY_LABELS,
  ROLE_CATEGORIES,
  formatRoleExperience,
  matchesExperienceRange,
  matchesPayRange,
  type ExperienceFilter,
  type PayRangeFilter,
  type RoleCategory,
} from '@/features/student/roles/student-roles-data'
import { useViewMode } from '@/hooks/useViewMode'

type ProviderRoleSort = 'pay-desc' | 'coverage-desc' | 'exp-asc' | 'name'
type CategoryFilter = 'all' | RoleCategory

const SORT_LABELS: Record<ProviderRoleSort, string> = {
  'pay-desc': 'Highest Pay (LPA)',
  'coverage-desc': 'Highest Catalog Coverage',
  'exp-asc': 'Lowest Experience Needed',
  name: 'Alphabetical (A-Z)',
}

interface ProviderAllRolesSectionProps {
  evaluatedRoles: ProviderEvaluatedRole[]
  onInspectRole: (entry: ProviderEvaluatedRole) => void
}

export function ProviderAllRolesSection({
  evaluatedRoles,
  onInspectRole,
}: ProviderAllRolesSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [payFilter, setPayFilter] = useState<PayRangeFilter>('all')
  const [experienceFilter, setExperienceFilter] =
    useState<ExperienceFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [sortBy, setSortBy] = useState<ProviderRoleSort>('pay-desc')
  const [viewMode, setViewMode] = useViewMode('provider-all-roles', 'list')

  const filteredRoles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return evaluatedRoles
      .filter(({ role }) => {
        if (categoryFilter !== 'all' && role.category !== categoryFilter) {
          return false
        }
        if (!matchesPayRange(role.payLpa, payFilter)) return false
        if (!matchesExperienceRange(role.experienceYears, experienceFilter)) {
          return false
        }
        if (!query) return true

        const haystack = [
          role.title,
          role.category,
          ...role.requiredSkills,
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(query)
      })
      .sort((a, b) => {
        if (sortBy === 'pay-desc') {
          return b.role.payLpa - a.role.payLpa || b.coveragePercent - a.coveragePercent
        }
        if (sortBy === 'coverage-desc') {
          return b.coveragePercent - a.coveragePercent || b.role.payLpa - a.role.payLpa
        }
        if (sortBy === 'exp-asc') {
          return (
            a.role.experienceYears - b.role.experienceYears ||
            b.role.payLpa - a.role.payLpa
          )
        }
        return a.role.title.localeCompare(b.role.title)
      })
  }, [
    evaluatedRoles,
    categoryFilter,
    payFilter,
    experienceFilter,
    searchQuery,
    sortBy,
  ])

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    payFilter !== 'all' ||
    experienceFilter !== 'all' ||
    categoryFilter !== 'all'

  const resetFilters = () => {
    setSearchQuery('')
    setPayFilter('all')
    setExperienceFilter('all')
    setCategoryFilter('all')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CardTitle className="flex items-center gap-2">
            <RiBriefcaseLine className="size-4 text-primary" />
            Available Career Roles ({filteredRoles.length})
          </CardTitle>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) setSortBy(value as ProviderRoleSort)
              }}
            >
              <SelectTrigger
                className="w-full sm:w-52"
                aria-label="Sort career roles"
              >
                <SelectValue>
                  {(value: string | null) =>
                    SORT_LABELS[(value as ProviderRoleSort) ?? 'pay-desc'] ??
                    SORT_LABELS['pay-desc']
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sort Roles</SelectLabel>
                  <SelectItem value="pay-desc">Highest Pay (LPA)</SelectItem>
                  <SelectItem value="coverage-desc">
                    Highest Catalog Coverage
                  </SelectItem>
                  <SelectItem value="exp-asc">
                    Lowest Experience Needed
                  </SelectItem>
                  <SelectItem value="name">Alphabetical (A-Z)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch roles layout"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-2.5 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search role or required skill..."
              aria-label="Search career roles"
              className="pl-8 pr-8"
            />
            {searchQuery ? (
              <ActionTooltip label="Clear search">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear role search"
                  className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <RiCloseLine className="size-3.5" />
                </Button>
              </ActionTooltip>
            ) : null}
          </div>

          <div className="lg:col-span-3">
            <Select
              value={payFilter}
              onValueChange={(value) =>
                setPayFilter((value as PayRangeFilter) ?? 'all')
              }
            >
              <SelectTrigger className="w-full" aria-label="Filter by pay (LPA)">
                <SelectValue>
                  {(value: string | null) =>
                    PAY_LABELS[(value as PayRangeFilter) ?? 'all'] ??
                    PAY_LABELS.all
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Pay (LPA)</SelectLabel>
                  <SelectItem value="all">All pay ranges</SelectItem>
                  <SelectItem value="up-to-12">Up to 12 LPA</SelectItem>
                  <SelectItem value="13-to-18">13 to 18 LPA</SelectItem>
                  <SelectItem value="19-plus">19+ LPA</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={experienceFilter}
              onValueChange={(value) =>
                setExperienceFilter((value as ExperienceFilter) ?? 'all')
              }
            >
              <SelectTrigger
                className="w-full"
                aria-label="Filter by experience needed"
              >
                <SelectValue>
                  {(value: string | null) =>
                    EXPERIENCE_LABELS[(value as ExperienceFilter) ?? 'all'] ??
                    EXPERIENCE_LABELS.all
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Experience Needed</SelectLabel>
                  <SelectItem value="all">All experience</SelectItem>
                  <SelectItem value="entry">0 to 1 yr</SelectItem>
                  <SelectItem value="mid">2 to 3 yrs</SelectItem>
                  <SelectItem value="senior">4+ yrs</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
            <Select
              value={categoryFilter}
              onValueChange={(value) =>
                setCategoryFilter((value as CategoryFilter) ?? 'all')
              }
            >
              <SelectTrigger className="w-full" aria-label="Filter by category">
                <SelectValue>
                  {(value: string | null) =>
                    value === 'all' || !value ? 'All categories' : value
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Domain</SelectLabel>
                  <SelectItem value="all">All categories</SelectItem>
                  {ROLE_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            {hasActiveFilters ? (
              <ActionTooltip label="Clear active filters">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={resetFilters}
                >
                  Clear
                </Button>
              </ActionTooltip>
            ) : null}
          </div>
        </div>

        {filteredRoles.length === 0 ? (
          <Alert>
            <RiAlertLine />
            <AlertTitle>No matching roles</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
              <span>
                Adjust search, pay (LPA), experience, or category filters to view
                available roles.
              </span>
              <Button type="button" size="xs" onClick={resetFilters}>
                Reset Filters
              </Button>
            </AlertDescription>
          </Alert>
        ) : viewMode === 'list' ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role &amp; Skills Needed</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Pay</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Your Courses Cover</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRoles.map((entry) => {
                  const { role, coveredSkills, coveragePercent } = entry
                  const coveredKeys = new Set(
                    coveredSkills.map((s) => s.toLowerCase()),
                  )

                  return (
                    <TableRow key={role.id}>
                      <TableCell className="max-w-md whitespace-normal">
                        <Button
                          type="button"
                          variant="link"
                          onClick={() => onInspectRole(entry)}
                          className="h-auto p-0 text-left text-sm font-medium whitespace-normal text-foreground hover:text-primary"
                        >
                          {role.title}
                        </Button>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {role.requiredSkills.map((skill) => {
                            const covered = coveredKeys.has(skill.toLowerCase())
                            return (
                              <Badge
                                key={skill}
                                variant={covered ? 'secondary' : 'outline'}
                                className="gap-1 text-[11px] font-normal"
                              >
                                {covered ? (
                                  <RiCheckLine className="size-3 text-primary" />
                                ) : null}
                                {skill}
                              </Badge>
                            )
                          })}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {role.category}
                      </TableCell>
                      <TableCell className="font-semibold tabular-nums">
                        {role.payLpa} LPA
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {formatRoleExperience(role.experienceYears)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={coveragePercent}
                            className="h-1.5 w-16"
                          />
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {coveredSkills.length}/{role.requiredSkills.length}{' '}
                            ({coveragePercent}%)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => onInspectRole(entry)}
                        >
                          Inspect Role
                          <RiArrowRightLine />
                        </Button>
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
              {filteredRoles.map((entry) => {
                const { role, coveredSkills, coveragePercent } = entry
                const coveredKeys = new Set(
                  coveredSkills.map((s) => s.toLowerCase()),
                )

                return (
                  <InteractiveCardFrame
                    key={role.id}
                    className="flex flex-col justify-between gap-3 rounded-lg border bg-card p-4"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <Badge variant="outline">{role.category}</Badge>
                          <Button
                            type="button"
                            variant="link"
                            onClick={() => onInspectRole(entry)}
                            className="mt-2 block h-auto p-0 text-left text-sm font-semibold whitespace-normal text-foreground hover:text-primary"
                          >
                            {role.title}
                          </Button>
                        </div>

                        <div className="shrink-0 rounded-md border bg-muted/40 px-2 py-1 text-xs font-semibold tabular-nums">
                          {role.payLpa} LPA
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {role.requiredSkills.map((skill) => {
                          const covered = coveredKeys.has(skill.toLowerCase())
                          return (
                            <Badge
                              key={skill}
                              variant={covered ? 'secondary' : 'outline'}
                              className="gap-1 text-[11px] font-normal"
                            >
                              {covered ? (
                                <RiCheckLine className="size-3 text-primary" />
                              ) : null}
                              {skill}
                            </Badge>
                          )
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 border-t pt-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>
                          Experience: {formatRoleExperience(role.experienceYears)}
                        </span>
                        <span className="tabular-nums">
                          Catalog: {coveredSkills.length}/
                          {role.requiredSkills.length} ({coveragePercent}%)
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <Progress
                          value={coveragePercent}
                          className="h-1.5 flex-1"
                        />
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => onInspectRole(entry)}
                        >
                          Inspect Role
                          <RiArrowRightLine />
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
