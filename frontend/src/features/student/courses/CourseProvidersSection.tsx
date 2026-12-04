import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiBookOpenLine,
  RiBuildingLine,
  RiCheckLine,
  RiCloseLine,
  RiExternalLinkLine,
  RiFilter3Line,
  RiSearchLine,
} from '@remixicon/react'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Button } from '@/components/ui/button'
import { useViewMode } from '@/hooks/useViewMode'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type {
  CatalogCourse,
  CatalogProvider,
} from '@/features/student/courses/student-courses-data'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'

interface CourseProvidersSectionProps {
  providers: CatalogProvider[]
  courses: CatalogCourse[]
  selectedProviderId: string
  onSelectProvider: (providerId: string) => void
}

export function CourseProvidersSection({
  providers,
  courses,
  selectedProviderId,
  onSelectProvider,
}: CourseProvidersSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useViewMode('courses-providers', 'grid')

  const courseCountsByProvider = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const course of courses) {
      counts[course.providerId] = (counts[course.providerId] ?? 0) + 1
    }
    return counts
  }, [courses])

  const approvedProviders = useMemo(
    () => providers.filter((provider) => provider.approved),
    [providers],
  )

  const filteredProviders = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase()
    if (!normalized) return approvedProviders
    return approvedProviders.filter(
      (provider) =>
        provider.name.toLowerCase().includes(normalized) ||
        provider.city.toLowerCase().includes(normalized) ||
        provider.state.toLowerCase().includes(normalized),
    )
  }, [approvedProviders, searchQuery])

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RiBuildingLine className="size-4 text-primary" />
              All Course Providers
              <span className="text-xs font-normal text-muted-foreground">
                ({approvedProviders.length})
              </span>
            </CardTitle>
            <CardDescription className="mt-1">
              Search approved providers by name, review details, or filter the
              courses below.
            </CardDescription>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search providers by name..."
                aria-label="Search course providers by name"
                className="pl-8 pr-8"
              />
              {searchQuery ? (
                <ActionTooltip label="Clear search">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear provider search"
                    className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <RiCloseLine className="size-3.5" />
                  </Button>
                </ActionTooltip>
              ) : null}
            </div>
            {selectedProviderId !== 'all' ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onSelectProvider('all')}
              >
                Reset
              </Button>
            ) : null}
            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch providers layout"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {filteredProviders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-6 text-center">
            <p className="text-xs text-muted-foreground">
              No course providers match &ldquo;{searchQuery.trim()}&rdquo;.
            </p>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setSearchQuery('')}
            >
              Clear Search
            </Button>
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'
                : 'flex flex-col gap-2.5'
            }
          >
            <AnimatePresence mode="popLayout">
              {filteredProviders.map((provider) => {
                const isSelected = selectedProviderId === provider.id
                const courseCount = courseCountsByProvider[provider.id] ?? 0
                const hasSafeSite = isSafeHttpUrl(provider.websiteUrl)

                return (
                  <InteractiveCardFrame
                    key={provider.id}
                    className={`rounded-lg border p-3.5 transition-colors ${
                      viewMode === 'grid'
                        ? 'flex flex-col justify-between gap-3'
                        : 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'
                    } ${
                      isSelected
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                        : 'bg-card'
                    }`}
                  >
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-start justify-between gap-2 sm:justify-start">
                      <h3 className="truncate text-sm font-semibold">
                        {provider.name}
                      </h3>
                      <span className="shrink-0 text-xs font-medium text-muted-foreground">
                        {provider.providerType === 'GOVERNMENT'
                          ? 'Government'
                          : 'Private'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {provider.city}, {provider.state}
                    </p>
                    <p className="pt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {provider.tagline}
                    </p>
                  </div>

                  <div
                    className={
                      viewMode === 'grid'
                        ? 'flex flex-wrap items-center justify-between gap-2 border-t pt-2.5'
                        : 'flex shrink-0 flex-wrap items-center gap-3'
                    }
                  >
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <RiBookOpenLine className="size-3.5" />
                        {courseCount}{' '}
                        {courseCount === 1 ? 'course' : 'courses'}
                      </span>
                      {hasSafeSite ? (
                        <ActionTooltip label={`Visit ${provider.name} website`}>
                          <a
                            href={provider.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
                          >
                            Website
                            <RiExternalLinkLine className="size-3" />
                          </a>
                        </ActionTooltip>
                      ) : null}
                    </div>

                    <Button
                      type="button"
                      size="xs"
                      variant={isSelected ? 'default' : 'outline'}
                      onClick={() =>
                        onSelectProvider(isSelected ? 'all' : provider.id)
                      }
                    >
                      {isSelected ? (
                        <>
                          <RiCheckLine />
                          Filtering
                        </>
                      ) : (
                        <>
                          <RiFilter3Line />
                          View Courses
                        </>
                      )}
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
