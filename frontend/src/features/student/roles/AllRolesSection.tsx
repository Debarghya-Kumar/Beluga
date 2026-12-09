import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiAddLine,
  RiAlertLine,
  RiBookOpenLine,
  RiBriefcaseLine,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiSearchLine,
  RiSparklingLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { useViewMode } from '@/lib/preferences'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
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
import type { EvaluatedCatalogRole } from '@/features/student/roles/RoleDetailDialog'
import {
  EXPERIENCE_LABELS,
  PAY_LABELS,
  matchesExperienceRange,
  matchesPayRange,
  type CatalogCareerRole,
  type ExperienceFilter,
  type PayRangeFilter,
} from '@/features/student/roles/student-roles-data'
import { ROUTES } from '@/routes/route-registry'

type RoleSortOption = 'best-match' | 'pay-desc' | 'exp-asc' | 'fewest-gaps'
type SkillStatusFilter = 'all' | 'missing' | 'covered'

const SORT_LABELS: Record<RoleSortOption, string> = {
  'best-match': 'Highest Match',
  'pay-desc': 'Highest Pay (LPA)',
  'exp-asc': 'Lowest Experience',
  'fewest-gaps': 'Fewest Gaps',
}

const SKILL_STATUS_LABELS: Record<SkillStatusFilter, string> = {
  all: 'All skills',
  missing: 'Missing only',
  covered: 'Covered only',
}

interface AllRolesSectionProps {
  tab: 'all' | 'goals' | 'skills'
  evaluatedRoles: EvaluatedCatalogRole[]
  coveredSkillKeys: Set<string>
  selectedRoleIds: Set<string>
  onToggleGoalRole: (role: CatalogCareerRole) => void
  onInspectRole: (entry: EvaluatedCatalogRole) => void
}

export function AllRolesSection({
  tab,
  evaluatedRoles,
  coveredSkillKeys,
  selectedRoleIds,
  onToggleGoalRole,
  onInspectRole,
}: AllRolesSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [payFilter, setPayFilter] = useState<PayRangeFilter>('all')
  const [experienceFilter, setExperienceFilter] =
    useState<ExperienceFilter>('all')
  const [sortBy, setSortBy] = useState<RoleSortOption>('best-match')
  const [emptyAlertDismissed, setEmptyAlertDismissed] = useState(false)
  const [viewMode, setViewMode] = useViewMode('student-all-roles-view')

  const [skillQuery, setSkillQuery] = useState('')
  const [skillStatusFilter, setSkillStatusFilter] =
    useState<SkillStatusFilter>('all')

  const filteredRoles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const list = evaluatedRoles.filter(({ role }) => {
      if (query.length > 0) {
        const inTitle = role.title.toLowerCase().includes(query)
        const inCategory = role.category.toLowerCase().includes(query)
        const inSkills = role.requiredSkills.some((skill) =>
          skill.toLowerCase().includes(query),
        )
        if (!inTitle && !inCategory && !inSkills) return false
      }
      if (!matchesPayRange(role.payLpa, payFilter)) return false
      if (!matchesExperienceRange(role.experienceYears, experienceFilter)) {
        return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'pay-desc') {
        return b.role.payLpa - a.role.payLpa || b.percent - a.percent
      }
      if (sortBy === 'exp-asc') {
        return (
          a.role.experienceYears - b.role.experienceYears ||
          b.percent - a.percent
        )
      }
      if (sortBy === 'fewest-gaps') {
        return a.left.length - b.left.length || b.percent - a.percent
      }
      return b.percent - a.percent || b.complied.length - a.complied.length
    })
  }, [evaluatedRoles, experienceFilter, payFilter, searchQuery, sortBy])

  const goalRoles = useMemo(
    () => evaluatedRoles.filter((entry) => selectedRoleIds.has(entry.role.id)),
    [evaluatedRoles, selectedRoleIds],
  )

  const skillRows = useMemo(() => {
    const map = new Map<
      string,
      { skill: string; isCovered: boolean; roles: string[] }
    >()

    for (const { role } of evaluatedRoles) {
      for (const skill of role.requiredSkills) {
        const key = skill.trim().toLowerCase()
        const existing = map.get(key)
        if (existing) {
          existing.roles.push(role.title)
        } else {
          map.set(key, {
            skill,
            isCovered: coveredSkillKeys.has(key),
            roles: [role.title],
          })
        }
      }
    }

    const normalizedQuery = skillQuery.trim().toLowerCase()

    return Array.from(map.values())
      .filter((row) => {
        if (skillStatusFilter === 'missing' && row.isCovered) return false
        if (skillStatusFilter === 'covered' && !row.isCovered) return false
        if (normalizedQuery.length > 0) {
          const inSkill = row.skill.toLowerCase().includes(normalizedQuery)
          const inRole = row.roles.some((title) =>
            title.toLowerCase().includes(normalizedQuery),
          )
          if (!inSkill && !inRole) return false
        }
        return true
      })
      .sort(
        (a, b) =>
          Number(a.isCovered) - Number(b.isCovered) ||
          b.roles.length - a.roles.length ||
          a.skill.localeCompare(b.skill),
      )
  }, [coveredSkillKeys, evaluatedRoles, skillQuery, skillStatusFilter])

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    payFilter !== 'all' ||
    experienceFilter !== 'all'

  const handleResetFilters = () => {
    setSearchQuery('')
    setPayFilter('all')
    setExperienceFilter('all')
    setEmptyAlertDismissed(false)
  }

  if (tab === 'goals') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiCheckLine className="size-4 text-primary" />
            Goal Roles ({goalRoles.length})
          </CardTitle>
          <CardDescription>
            Target roles tracked on your dashboard and course recommendations
          </CardDescription>
          <CardAction>
            <Link
              to={`${ROUTES.student.allRoles}?tab=all`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Browse All Roles
            </Link>
          </CardAction>
        </CardHeader>

        <CardContent>
          {goalRoles.length === 0 ? (
            <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed p-4 sm:flex-row sm:items-center">
              <p className="text-xs text-muted-foreground">
                No goal roles selected. Add roles from All Roles to track skill
                coverage.
              </p>
              <Link
                to={`${ROUTES.student.allRoles}?tab=all`}
                className={buttonVariants({ size: 'xs' })}
              >
                Explore All Roles
              </Link>
            </div>
          ) : (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Pay</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>Match</TableHead>
                    <TableHead>Missing Skills</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {goalRoles.map((entry) => {
                    const { role, complied, left, percent } = entry
                    return (
                      <TableRow key={role.id}>
                        <TableCell>
                          <div className="font-medium">{role.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {role.category}
                          </div>
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {role.payLpa} LPA
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {role.experienceYears === 0
                            ? 'Entry'
                            : `${role.experienceYears}+ yrs`}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={percent} className="h-1.5 w-16" />
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {complied.length}/{role.requiredSkills.length} (
                              {percent}%)
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs whitespace-normal text-xs text-muted-foreground">
                          {left.length > 0 ? left.join(', ') : 'None'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              onClick={() => onInspectRole(entry)}
                            >
                              Details
                            </Button>
                            {left.length > 0 ? (
                              <ActionTooltip label="Find courses for missing skills">
                                <Link
                                  to={`${ROUTES.student.courses}?tab=recommended`}
                                  className={buttonVariants({
                                    variant: 'ghost',
                                    size: 'icon-xs',
                                  })}
                                  aria-label={`Courses for ${role.title}`}
                                >
                                  <RiBookOpenLine />
                                </Link>
                              </ActionTooltip>
                            ) : null}
                            <ActionTooltip label={`Remove ${role.title}`}>
                              <Button
                                type="button"
                                size="icon-xs"
                                variant="ghost"
                                aria-label={`Remove ${role.title}`}
                                onClick={() => onToggleGoalRole(role)}
                              >
                                <RiDeleteBinLine className="text-muted-foreground" />
                              </Button>
                            </ActionTooltip>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  if (tab === 'skills') {
    return (
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <RiSparklingLine className="size-4 text-primary" />
                Skills Matrix ({skillRows.length})
              </CardTitle>
              <CardDescription>
                Required skills across all career roles compared against your
                covered skills
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-52">
                <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={skillQuery}
                  onChange={(event) => setSkillQuery(event.target.value)}
                  placeholder="Filter skill or role..."
                  aria-label="Filter skills matrix"
                  className="pl-8"
                />
              </div>

              <Select
                value={skillStatusFilter}
                onValueChange={(value) =>
                  setSkillStatusFilter((value as SkillStatusFilter) ?? 'all')
                }
              >
                <SelectTrigger
                  className="w-full sm:w-36"
                  aria-label="Filter skill coverage status"
                >
                  <SelectValue>
                    {(value: string | null) =>
                      SKILL_STATUS_LABELS[
                        (value as SkillStatusFilter) ?? 'all'
                      ] ?? SKILL_STATUS_LABELS.all
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Status</SelectLabel>
                    <SelectItem value="all">All skills</SelectItem>
                    <SelectItem value="missing">Missing only</SelectItem>
                    <SelectItem value="covered">Covered only</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Skill</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Required By Roles</TableHead>
                  <TableHead>Count</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {skillRows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-6 text-center text-xs text-muted-foreground"
                    >
                      No skills match the active filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  skillRows.map((row) => (
                    <TableRow key={row.skill}>
                      <TableCell className="font-medium">{row.skill}</TableCell>
                      <TableCell
                        className={
                          row.isCovered
                            ? 'text-xs font-medium text-primary'
                            : 'text-xs text-muted-foreground'
                        }
                      >
                        {row.isCovered ? 'Covered' : 'Missing'}
                      </TableCell>
                      <TableCell className="max-w-md whitespace-normal text-xs text-muted-foreground">
                        {row.roles.join(', ')}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {row.roles.length}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.isCovered ? (
                          <span className="text-xs text-muted-foreground">
                            Ready
                          </span>
                        ) : (
                          <Link
                            to={`${ROUTES.student.courses}?tab=all`}
                            className={buttonVariants({
                              variant: 'outline',
                              size: 'xs',
                            })}
                          >
                            Find Courses
                          </Link>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <RiBriefcaseLine className="size-4 text-primary" />
              All Roles ({filteredRoles.length})
            </CardTitle>
            <CardDescription>
              Filter career roles by pay (LPA), experience, and required skills
            </CardDescription>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) setSortBy(value as RoleSortOption)
              }}
            >
              <SelectTrigger
                className="w-full flex-1 sm:w-44 sm:flex-initial"
                aria-label="Sort roles"
              >
                <SelectValue>
                  {(value: string | null) =>
                    SORT_LABELS[(value as RoleSortOption) ?? 'best-match'] ??
                    SORT_LABELS['best-match']
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sort By</SelectLabel>
                  <SelectItem value="best-match">Highest Match</SelectItem>
                  <SelectItem value="pay-desc">Highest Pay (LPA)</SelectItem>
                  <SelectItem value="exp-asc">Lowest Experience</SelectItem>
                  <SelectItem value="fewest-gaps">Fewest Gaps</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch all roles layout"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setEmptyAlertDismissed(false)
              }}
              placeholder="Search role or required skill..."
              aria-label="Search roles"
              className="pr-8 pl-8"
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
              onValueChange={(value) => {
                setPayFilter((value as PayRangeFilter) ?? 'all')
                setEmptyAlertDismissed(false)
              }}
            >
              <SelectTrigger className="w-full" aria-label="Filter by pay">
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
              onValueChange={(value) => {
                setExperienceFilter((value as ExperienceFilter) ?? 'all')
                setEmptyAlertDismissed(false)
              }}
            >
              <SelectTrigger
                className="w-full"
                aria-label="Filter by experience"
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
                  <SelectLabel>Experience</SelectLabel>
                  <SelectItem value="all">All experience</SelectItem>
                  <SelectItem value="entry">0 to 1 yr</SelectItem>
                  <SelectItem value="mid">2 to 3 yrs</SelectItem>
                  <SelectItem value="senior">4+ yrs</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 w-full"
              disabled={!hasActiveFilters}
              onClick={handleResetFilters}
            >
              Clear
            </Button>
          </div>
        </div>

        {filteredRoles.length === 0 ? (
          emptyAlertDismissed ? (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed p-4 text-xs text-muted-foreground">
              <span>No roles match these filters.</span>
              <Button type="button" size="xs" onClick={handleResetFilters}>
                Reset Filters
              </Button>
            </div>
          ) : (
            <Alert
              variant="default"
              onClose={() => setEmptyAlertDismissed(true)}
              closeLabel="Close empty roles alert"
            >
              <RiAlertLine />
              <AlertTitle>No matching roles</AlertTitle>
              <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
                <span>Adjust search, pay, or experience filters.</span>
                <Button type="button" size="xs" onClick={handleResetFilters}>
                  Reset Filters
                </Button>
              </AlertDescription>
            </Alert>
          )
        ) : viewMode === 'list' ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role &amp; Required Skills</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Pay</TableHead>
                  <TableHead>Exp</TableHead>
                  <TableHead>Match</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRoles.map((entry) => {
                  const { role, complied, percent } = entry
                  const isGoal = selectedRoleIds.has(role.id)

                  return (
                    <TableRow key={role.id}>
                      <TableCell className="max-w-sm whitespace-normal">
                        <div className="flex flex-wrap items-center gap-2 font-medium">
                          <Button
                            type="button"
                            variant="link"
                            onClick={() => onInspectRole(entry)}
                            className="h-auto p-0 text-left text-sm font-medium whitespace-normal text-foreground hover:text-primary"
                          >
                            {role.title}
                          </Button>
                          {isGoal ? (
                            <Badge variant="secondary" className="text-[11px]">
                              Goal
                            </Badge>
                          ) : null}
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {role.requiredSkills.join(', ')}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {role.category}
                      </TableCell>
                      <TableCell className="font-medium tabular-nums">
                        {role.payLpa} LPA
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {role.experienceYears === 0
                          ? 'Entry'
                          : `${role.experienceYears}+ yrs`}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={percent} className="h-1.5 w-14" />
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {complied.length}/{role.requiredSkills.length} (
                            {percent}%)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => onInspectRole(entry)}
                          >
                            Details
                          </Button>
                          <ActionTooltip
                            label={
                              isGoal
                                ? `Remove ${role.title} from Goal Roles`
                                : `Add ${role.title} to Goal Roles`
                            }
                          >
                            <Button
                              type="button"
                              size="xs"
                              variant={isGoal ? 'secondary' : 'default'}
                              onClick={() => onToggleGoalRole(role)}
                            >
                              {isGoal ? <RiCheckLine /> : <RiAddLine />}
                              {isGoal ? 'Added' : 'Add Goal'}
                            </Button>
                          </ActionTooltip>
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
              {filteredRoles.map((entry) => {
                const { role, complied, percent } = entry
                const isGoal = selectedRoleIds.has(role.id)

                return (
                  <InteractiveCardFrame
                    key={role.id}
                    className="flex flex-col justify-between gap-3 rounded-lg border bg-card p-4"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="outline">{role.category}</Badge>
                            {isGoal ? (
                              <Badge variant="secondary">Goal</Badge>
                            ) : null}
                          </div>
                          <Button
                            type="button"
                            variant="link"
                            onClick={() => onInspectRole(entry)}
                            className="mt-2 block h-auto p-0 text-left text-sm font-semibold whitespace-normal text-foreground hover:text-primary"
                          >
                            {role.title}
                          </Button>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-sm font-semibold text-foreground tabular-nums">
                            {role.payLpa} LPA
                          </div>
                          <div className="text-[11px] text-muted-foreground tabular-nums">
                            {role.experienceYears === 0
                              ? 'Entry level'
                              : `${role.experienceYears}+ yrs`}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {role.requiredSkills.map((skill) => {
                          const covered = coveredSkillKeys.has(
                            skill.trim().toLowerCase(),
                          )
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

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
                      <div className="flex items-center gap-2">
                        <Progress value={percent} className="h-1.5 w-16" />
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {complied.length}/{role.requiredSkills.length} (
                          {percent}%)
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => onInspectRole(entry)}
                        >
                          Details
                        </Button>
                        <ActionTooltip
                          label={
                            isGoal
                              ? `Remove ${role.title} from Goal Roles`
                              : `Add ${role.title} to Goal Roles`
                          }
                        >
                          <Button
                            type="button"
                            size="xs"
                            variant={isGoal ? 'secondary' : 'default'}
                            onClick={() => onToggleGoalRole(role)}
                          >
                            {isGoal ? <RiCheckLine /> : <RiAddLine />}
                            {isGoal ? 'Added' : 'Add Goal'}
                          </Button>
                        </ActionTooltip>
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
