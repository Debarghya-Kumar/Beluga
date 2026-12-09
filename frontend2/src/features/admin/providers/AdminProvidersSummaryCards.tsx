import {
  RiBookOpenLine,
  RiBuildingLine,
  RiForbidLine,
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
import type { AdminProviderRecord } from '@/features/admin/admin-data'
import type { KickedProviderRecord } from '@/types/admin'

interface AdminProvidersSummaryCardsProps {
  providers: AdminProviderRecord[]
  kickedProviders: KickedProviderRecord[]
}

export function AdminProvidersSummaryCards({
  providers,
  kickedProviders,
}: AdminProvidersSummaryCardsProps) {
  const govCount = providers.filter(
    (provider) => provider.providerType === 'GOVERNMENT',
  ).length
  const privateCount = providers.length - govCount

  const runningCourses = providers.reduce(
    (sum, p) => sum + p.runningCoursesCount,
    0,
  )
  const discontinuedCourses = providers.reduce(
    (sum, p) => sum + p.discontinuedCoursesCount,
    0,
  )

  const ratedProviders = providers.filter((p) => p.avgRating > 0)
  const avgRating =
    ratedProviders.length > 0
      ? ratedProviders.reduce((sum, p) => sum + p.avgRating, 0) /
        ratedProviders.length
      : 0

  const totalEnlisted = providers.reduce(
    (sum, p) => sum + p.enlistedStudentsCount,
    0,
  )

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-admin-course-providers"
      title="Course Providers Summary"
      summary={`${providers.length} verified · ${runningCourses} running courses · ${avgRating > 0 ? avgRating.toFixed(1) : '0.0'} rating · ${kickedProviders.length} kicked`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Verified Providers
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {providers.length}
              </CardTitle>
              <CardAction>
                <RiBuildingLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {privateCount} private · {govCount} government
              </div>
              <div className="text-muted-foreground">
                Approved institutions able to host cohorts
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Catalog Courses
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {runningCourses + discontinuedCourses}
              </CardTitle>
              <CardAction>
                <RiBookOpenLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {runningCourses} running · {discontinuedCourses} discontinued
              </div>
              <div className="text-muted-foreground">
                Active vs. archived courses across providers
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Average Provider Rating
              </CardDescription>
              <CardTitle className="flex items-center gap-2 text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                <RiStarFill className="size-5 text-amber-500" />
                {avgRating > 0 ? avgRating.toFixed(1) : '0.0'}
              </CardTitle>
              <CardAction>
                <span className="text-xs font-medium text-muted-foreground">
                  {totalEnlisted} enlisted
                </span>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Across {ratedProviders.length} rated{' '}
                {ratedProviders.length === 1 ? 'provider' : 'providers'}
              </div>
              <div className="text-muted-foreground">
                Weighted from student course feedback
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Platform Kicked
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {kickedProviders.length}
              </CardTitle>
              <CardAction>
                <RiForbidLine className="size-4 text-destructive" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Courses suspended on removal
              </div>
              <div className="text-muted-foreground">
                Enrolled students receive replacement & coupon remedies
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>
      </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
