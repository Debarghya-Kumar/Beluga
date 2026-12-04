import { useMemo, useState } from 'react'
import {
  RiBriefcaseLine,
  RiCheckboxCircleLine,
  RiFlagLine,
  RiSparklingLine,
} from '@remixicon/react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { CollapsibleSummarySection } from '@/components/shared/CollapsibleSummarySection'
import { MobilePageTabs } from '@/components/shared/MobilePageTabs'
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
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { INITIAL_COVERED_SKILLS } from '@/features/student/dashboard/student-dashboard-data'
import { computeSkillStats } from '@/features/student/dashboard/student-skill-utils'
import { AllRolesSection } from '@/features/student/roles/AllRolesSection'
import {
  RoleDetailDialog,
  type EvaluatedCatalogRole,
} from '@/features/student/roles/RoleDetailDialog'
import {
  CATALOG_CAREER_ROLES,
  type CatalogCareerRole,
} from '@/features/student/roles/student-roles-data'
import { useStudentGoalRoles } from '@/hooks/useStudentGoalRoles'
import { FAST_TRANSITION } from '@/lib/motion'
import { ROUTES } from '@/routes/paths'

type AllRolesTab = 'all' | 'goals' | 'skills'

function resolveAllRolesTab(rawTab: string | null): AllRolesTab {
  if (rawTab === 'all' || rawTab === 'goals' || rawTab === 'skills') {
    return rawTab
  }
  return 'all'
}

export default function StudentAllRolesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolveAllRolesTab(searchParams.get('tab'))

  const { selectedRoleIds, addGoalRole, removeGoalRole } =
    useStudentGoalRoles()
  const [inspectedRoleId, setInspectedRoleId] = useState<string | null>(null)

  const selectedRoleIdSet = useMemo(
    () => new Set(selectedRoleIds),
    [selectedRoleIds],
  )

  const coveredSkillKeys = useMemo(
    () =>
      new Set(INITIAL_COVERED_SKILLS.map((skill) => skill.trim().toLowerCase())),
    [],
  )

  const evaluatedRoles = useMemo<EvaluatedCatalogRole[]>(() => {
    const stats = computeSkillStats(CATALOG_CAREER_ROLES, INITIAL_COVERED_SKILLS)
    return stats.perRole.map((item) => ({
      role: item.role as CatalogCareerRole,
      complied: item.complied,
      left: item.left,
      percent: item.percent,
    }))
  }, [])

  const inspectedEntry = useMemo(
    () =>
      evaluatedRoles.find((entry) => entry.role.id === inspectedRoleId) ?? null,
    [evaluatedRoles, inspectedRoleId],
  )

  const handleToggleGoalRole = (role: CatalogCareerRole) => {
    if (selectedRoleIdSet.has(role.id)) {
      removeGoalRole(role.id)
      toast.success(`Removed "${role.title}" from your goal roles.`)
      return
    }
    addGoalRole(role.id)
    toast.success(`Added "${role.title}" to your goal roles.`)
  }

  const avgRoleMatchPercent = useMemo(() => {
    if (evaluatedRoles.length === 0) return 0
    return Math.round(
      evaluatedRoles.reduce((sum, entry) => sum + entry.percent, 0) /
        evaluatedRoles.length,
    )
  }, [evaluatedRoles])

  const highMatchCount = useMemo(
    () => evaluatedRoles.filter((entry) => entry.percent >= 70).length,
    [evaluatedRoles],
  )

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <CollapsibleSummarySection
        storageKey="skilltrack-summary-student-roles"
        title="Career Roles Summary"
        summary={`${evaluatedRoles.length} catalog roles · ${selectedRoleIds.length} goals · ${coveredSkillKeys.size} covered skills · ${avgRoleMatchPercent}% avg match`}
      >
        <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Catalog Roles
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {evaluatedRoles.length}
                </CardTitle>
                <CardAction>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                    <RiBriefcaseLine className="size-3.5 text-primary" />
                    {highMatchCount} strong fits
                  </span>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Benchmarked career tracks
                </div>
                <div className="text-muted-foreground">
                  Ranked by skill overlap and LPA
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Goal Roles
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {selectedRoleIds.length}
                </CardTitle>
                <CardAction>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <RiFlagLine className="size-3.5 text-primary" />
                    Pinned
                  </span>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Tracked on your dashboard
                </div>
                <div className="text-muted-foreground">
                  Drive skill gaps and AI advice
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Covered Skills
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {coveredSkillKeys.size}
                </CardTitle>
                <CardAction>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <RiCheckboxCircleLine className="size-3.5 text-primary" />
                    Verified
                  </span>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Skills matched across roles
                </div>
                <div className="text-muted-foreground">
                  Matched against job benchmarks
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Average Role Match
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {avgRoleMatchPercent}%
                </CardTitle>
                <CardAction>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <RiSparklingLine className="size-3.5 text-primary" />
                    Catalog avg
                  </span>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Across all target career paths
                </div>
                <div className="text-muted-foreground">
                  Inspect any role for skill gaps
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>
        </StaggerGroup>
      </CollapsibleSummarySection>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            setSearchParams(
              { tab: resolveAllRolesTab(value) },
              { replace: true },
            )
          }
        }}
        className="flex flex-col gap-4"
      >
        <MobilePageTabs pathname={ROUTES.student.allRoles} />

        <TabsContent value="all">
          <motion.div
            key="roles-all"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <AllRolesSection
              tab="all"
              evaluatedRoles={evaluatedRoles}
              coveredSkillKeys={coveredSkillKeys}
              selectedRoleIds={selectedRoleIdSet}
              onToggleGoalRole={handleToggleGoalRole}
              onInspectRole={(entry) => setInspectedRoleId(entry.role.id)}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="goals">
          <motion.div
            key="roles-goals"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <AllRolesSection
              tab="goals"
              evaluatedRoles={evaluatedRoles}
              coveredSkillKeys={coveredSkillKeys}
              selectedRoleIds={selectedRoleIdSet}
              onToggleGoalRole={handleToggleGoalRole}
              onInspectRole={(entry) => setInspectedRoleId(entry.role.id)}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="skills">
          <motion.div
            key="roles-skills"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <AllRolesSection
              tab="skills"
              evaluatedRoles={evaluatedRoles}
              coveredSkillKeys={coveredSkillKeys}
              selectedRoleIds={selectedRoleIdSet}
              onToggleGoalRole={handleToggleGoalRole}
              onInspectRole={(entry) => setInspectedRoleId(entry.role.id)}
            />
          </motion.div>
        </TabsContent>
      </Tabs>

      <RoleDetailDialog
        entry={inspectedEntry}
        open={Boolean(inspectedEntry)}
        isGoalRole={
          inspectedEntry ? selectedRoleIdSet.has(inspectedEntry.role.id) : false
        }
        onOpenChange={(open) => {
          if (!open) setInspectedRoleId(null)
        }}
        onToggleGoalRole={handleToggleGoalRole}
      />
    </div>
  )
}
