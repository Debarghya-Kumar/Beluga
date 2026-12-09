import { useState } from 'react'
import {
  RiAddLine,
  RiBriefcaseLine,
  RiDeleteBinLine,
  RiSearchLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ROUTES } from '@/routes/route-registry'
import type { CareerRole } from '@/types/common'
import type { OverallSkillStats } from '@/features/student/student-store'

interface RolesAndSkillsSectionProps {
  selectedRoles: CareerRole[]
  allRoles: CareerRole[]
  skillStats: OverallSkillStats
  onAddRole: (roleId: string) => void
  onRemoveRole: (roleId: string) => void
  view?: 'all' | 'roles' | 'skills'
}

export function RolesAndSkillsSection({
  selectedRoles,
  allRoles,
  skillStats,
  onAddRole,
  onRemoveRole,
  view = 'all',
}: RolesAndSkillsSectionProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [rolesViewMode, setRolesViewMode] = useViewMode(
    'dashboard-roles',
    'grid',
  )
  const [skillsViewMode, setSkillsViewMode] = useViewMode(
    'dashboard-skills',
    'grid',
  )

  const selectedIds = new Set(selectedRoles.map((r) => r.id))
  const unselectedRoles = allRoles.filter(
    (role) =>
      !selectedIds.has(role.id) &&
      (role.title.toLowerCase().includes(query.toLowerCase()) ||
        role.requiredSkills.some((skill) =>
          skill.toLowerCase().includes(query.toLowerCase()),
        )),
  )

  const rolesCard = (
    <Card>
      <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiBriefcaseLine className="size-4 text-primary" />
            Roles
          </CardTitle>
          <CardDescription>
            Target career roles selected for your skill-gap goals
          </CardDescription>
          <CardAction className="flex flex-wrap items-center gap-2">
            <ViewModeToggle
              value={rolesViewMode}
              onChange={setRolesViewMode}
              ariaLabel="Switch roles layout"
            />
            <ActionTooltip label="Browse full career role catalog">
              <Link
                to={ROUTES.student.allRoles}
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                All Roles
              </Link>
            </ActionTooltip>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger
                render={
                  <Button size="sm">
                    <RiAddLine />
                    Add Role
                  </Button>
                }
              />
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Search and Add Goal Role</DialogTitle>
                  <DialogDescription>
                    Select a career role to track its required skills on your
                    dashboard.
                  </DialogDescription>
                </DialogHeader>
                <div className="relative">
                  <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search role or skill..."
                    className="pl-8"
                  />
                </div>
                <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
                  {unselectedRoles.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                      No matching unselected roles found.
                    </p>
                  ) : (
                    unselectedRoles.map((role) => (
                      <div
                        key={role.id}
                        className="flex items-start justify-between gap-3 rounded-lg border p-3"
                      >
                        <div className="min-w-0">
                          <div className="font-medium">{role.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {role.payLpa} LPA · {role.experienceYears}+ yrs exp
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Skills: {role.requiredSkills.join(', ')}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => {
                            onAddRole(role.id)
                            setOpen(false)
                            setQuery('')
                          }}
                        >
                          Add
                        </Button>
                      </div>
                    ))
                  )}
                </div>
                <DialogFooter showCloseButton />
              </DialogContent>
            </Dialog>
          </CardAction>
        </CardHeader>
        <CardContent
          className={
            rolesViewMode === 'grid' && selectedRoles.length > 0
              ? 'grid grid-cols-1 gap-2.5 md:grid-cols-2'
              : 'flex flex-col gap-2'
          }
        >
          {selectedRoles.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No target roles selected yet. Click Add Role to start tracking.
            </p>
          ) : (
            selectedRoles.map((role) => (
              <div
                key={role.id}
                className="flex items-center justify-between gap-2 rounded-lg border p-3"
              >
                <div className="min-w-0">
                  <div className="font-medium">{role.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {role.payLpa} LPA · {role.experienceYears}+ yrs ·{' '}
                    {role.requiredSkills.length} skills required
                  </div>
                </div>
                <ActionTooltip label={`Remove ${role.title}`}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${role.title}`}
                    onClick={() => onRemoveRole(role.id)}
                  >
                    <RiDeleteBinLine className="size-4 text-muted-foreground" />
                  </Button>
                </ActionTooltip>
              </div>
            ))
          )}
        </CardContent>
      </Card>
  )

  const skillsCard = (
      <Card>
        <CardHeader>
          <CardTitle>Skills Coverage</CardTitle>
          <CardDescription>
            Total covered skills vs remaining skills per selected role
          </CardDescription>
          <CardAction className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {skillStats.coveredUnique} / {skillStats.totalUnique} (
              {skillStats.scorePercent}%)
            </span>
            <ViewModeToggle
              value={skillsViewMode}
              onChange={setSkillsViewMode}
              ariaLabel="Switch skills coverage layout"
            />
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Progress value={skillStats.scorePercent} className="gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Overall Skill Score
            </span>
            <span className="ml-auto text-xs font-semibold tabular-nums">
              {skillStats.scorePercent}%
            </span>
          </Progress>

          <Separator />

          <div
            className={
              skillsViewMode === 'grid' && skillStats.perRole.length > 0
                ? 'grid grid-cols-1 gap-3 md:grid-cols-2'
                : 'flex flex-col gap-3'
            }
          >
            {skillStats.perRole.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Select at least one role to see role-wise skill counts.
              </p>
            ) : (
              skillStats.perRole.map(({ role, complied, left, percent }) => (
                <div key={role.id} className="flex flex-col gap-2 rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{role.title}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {complied.length} complied · {left.length} left
                    </span>
                  </div>
                  <Progress value={percent} />
                  <div className="flex flex-col gap-1 pt-1 text-xs">
                    {complied.length > 0 ? (
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">
                          Covered:{' '}
                        </span>
                        {complied.join(', ')}
                      </p>
                    ) : null}
                    {left.length > 0 ? (
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">
                          Remaining:{' '}
                        </span>
                        {left.join(', ')}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
  )

  if (view === 'roles') return rolesCard
  if (view === 'skills') return skillsCard

  return (
    <div className="flex flex-col gap-4">
      {rolesCard}
      {skillsCard}
    </div>
  )
}
