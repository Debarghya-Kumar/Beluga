import {
  RiBookOpenLine,
  RiBriefcaseLine,
  RiSparklingLine,
  RiStarFill,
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
import {
  findTopUncoveredSkillDemand,
  type ProviderEvaluatedRole,
} from '@/features/provider/roles/provider-roles-data'

interface ProviderRolesSummaryCardsProps {
  evaluatedRoles: ProviderEvaluatedRole[]
}

export function ProviderRolesSummaryCards({
  evaluatedRoles,
}: ProviderRolesSummaryCardsProps) {
  const highestPayEntry = evaluatedRoles.reduce<ProviderEvaluatedRole | null>(
    (best, current) =>
      !best || current.role.payLpa > best.role.payLpa ? current : best,
    null,
  )

  const avgCoverage =
    evaluatedRoles.length > 0
      ? Math.round(
          evaluatedRoles.reduce((sum, entry) => sum + entry.coveragePercent, 0) /
            evaluatedRoles.length,
        )
      : 0

  const topGapSkill = findTopUncoveredSkillDemand(evaluatedRoles)
  const categoriesCount = new Set(
    evaluatedRoles.map((entry) => entry.role.category),
  ).size

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-provider-roles"
      title="Roles Summary"
      summary={`${evaluatedRoles.length} roles · Top pay ${highestPayEntry ? `${highestPayEntry.role.payLpa} LPA` : '0 LPA'} · ${avgCoverage}% coverage`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Available Career Roles
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {evaluatedRoles.length}
            </CardTitle>
            <CardAction>
              <RiBriefcaseLine className="size-4 text-primary" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              Across {categoriesCount} career domains
            </div>
            <div className="text-muted-foreground">
              Filter by pay (LPA) &amp; experience
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Highest Role Pay
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {highestPayEntry ? `${highestPayEntry.role.payLpa} LPA` : '0 LPA'}
            </CardTitle>
            <CardAction>
              <RiStarFill className="size-4 text-amber-500" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {highestPayEntry?.role.title ?? 'No roles available'}
            </div>
            <div className="text-muted-foreground">
              {highestPayEntry
                ? `${highestPayEntry.role.experienceYears}+ yrs experience needed`
                : 'Compensation benchmark'}
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Average Catalog Coverage
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {avgCoverage}%
            </CardTitle>
            <CardAction>
              <RiBookOpenLine className="size-4 text-primary" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              Required skills taught by your courses
            </div>
            <div className="text-muted-foreground">
              Measured across active courses
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>

      <StaggerItem className="h-full">
        <Card className="@container/card h-full">
          <CardHeader>
            <CardDescription className="line-clamp-1">
              Top Curriculum Opportunity
            </CardDescription>
            <CardTitle className="truncate text-2xl font-semibold @[250px]/card:text-3xl">
              {topGapSkill ? topGapSkill.skill : 'Full Match'}
            </CardTitle>
            <CardAction>
              <RiSparklingLine className="size-4 text-primary" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
            <div className="line-clamp-1 font-medium">
              {topGapSkill
                ? `Needed in ${topGapSkill.roleCount} market ${topGapSkill.roleCount === 1 ? 'role' : 'roles'}`
                : 'All listed role skills covered'}
            </div>
            <div className="text-muted-foreground">
              High-demand gap to build next
            </div>
          </CardFooter>
        </Card>
      </StaggerItem>
    </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
