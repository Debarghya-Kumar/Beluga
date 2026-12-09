import {
  RiBuildingLine,
  RiCalendarLine,
  RiForbidLine,
  RiGraduationCapLine,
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
import type { KickedProviderRecord, KickedStudentRecord } from '@/types/admin'

interface AdminKickedSummaryCardsProps {
  kickedProviders: KickedProviderRecord[]
  kickedStudents: KickedStudentRecord[]
}

export function AdminKickedSummaryCards({
  kickedProviders,
  kickedStudents,
}: AdminKickedSummaryCardsProps) {
  const totalKicked = kickedProviders.length + kickedStudents.length

  const latestAction = [
    ...kickedProviders.map((item) => ({
      name: item.name,
      removedAt: item.removedAt,
      kind: 'Provider',
    })),
    ...kickedStudents.map((item) => ({
      name: item.name,
      removedAt: item.removedAt,
      kind: 'Student',
    })),
  ].sort((a, b) => b.removedAt.localeCompare(a.removedAt))[0]

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-admin-kicked"
      title="Kicked Accounts Summary"
      summary={`${totalKicked} total kicked · ${kickedProviders.length} providers · ${kickedStudents.length} students`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Total Kicked
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {totalKicked}
              </CardTitle>
              <CardAction>
                <RiForbidLine className="size-4 text-destructive" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {kickedProviders.length} providers · {kickedStudents.length}{' '}
                students
              </div>
              <div className="text-muted-foreground">
                Platform-removed accounts blocked from login
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Kicked Providers
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {kickedProviders.length}
              </CardTitle>
              <CardAction>
                <RiBuildingLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Active courses suspended on removal
              </div>
              <div className="text-muted-foreground">
                Student certificates kept intact with remedies
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Kicked Students
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {kickedStudents.length}
              </CardTitle>
              <CardAction>
                <RiGraduationCapLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Refresh tokens revoked immediately
              </div>
              <div className="text-muted-foreground">
                Separate from course-level instructor kicks
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Latest Action
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {latestAction ? latestAction.removedAt : 'None'}
              </CardTitle>
              <CardAction>
                <RiCalendarLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {latestAction
                  ? `${latestAction.name} (${latestAction.kind})`
                  : 'Archive cleared'}
              </div>
              <div className="text-muted-foreground">
                Most recent moderation timestamp recorded
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>
      </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
