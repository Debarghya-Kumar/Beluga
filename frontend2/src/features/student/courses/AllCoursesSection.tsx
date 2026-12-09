import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiAddLine,
  RiAlertLine,
  RiBookOpenLine,
  RiCheckLine,
  RiCheckboxCircleLine,
  RiCloseLine,
  RiFileCopyLine,
  RiFilter3Line,
  RiPlayCircleLine,
  RiSearchLine,
  RiStarFill,
  RiTimeLine,
  RiUserFollowLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useViewMode } from '@/hooks/useViewMode'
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
import type {
  CatalogCourse,
  CatalogProvider,
} from '@/features/student/courses/student-courses-data'

type CourseSortOption = 'popular' | 'recommended' | 'rating' | 'duration'

const SORT_LABELS: Record<CourseSortOption, string> = {
  popular: 'Most Popular Courses',
  recommended: 'Best Skill Match',
  rating: 'Highest Rated',
  duration: 'Shortest Duration',
}

interface AllCoursesSectionProps {
  courses: CatalogCourse[]
  providers: CatalogProvider[]
  enrolledCourseIds: Set<string>
  uncoveredSkillKeys: Set<string>
  courseSearch: string
  onCourseSearchChange: (value: string) => void
  selectedProviderId: string
  onProviderChange: (providerId: string) => void
  selectedSkills: string[]
  onToggleSkill: (skill: string) => void
  onClearFilters: () => void
  onEnroll: (course: CatalogCourse) => void
  onInspectCourse: (course: CatalogCourse) => void
}

export function AllCoursesSection({
  courses,
  providers,
  enrolledCourseIds,
  uncoveredSkillKeys,
  courseSearch,
  onCourseSearchChange,
  selectedProviderId,
  onProviderChange,
  selectedSkills,
  onToggleSkill,
  onClearFilters,
  onEnroll,
  onInspectCourse,
}: AllCoursesSectionProps) {
  const [sortBy, setSortBy] = useState<CourseSortOption>('popular')
  const [viewMode, setViewMode] = useViewMode('courses-all', 'grid')
  const [matchAllSkills, setMatchAllSkills] = useState(false)
  const [emptyFilterAlertDismissed, setEmptyFilterAlertDismissed] =
    useState(false)
  const [copiedFilters, setCopiedFilters] = useState(false)

  const approvedProviders = useMemo(
    () => providers.filter((p) => p.approved),
    [providers],
  )

  const providerLabelMap = useMemo(() => {
    const map: Record<string, string> = { all: 'All course providers' }
    for (const provider of approvedProviders) {
      map[provider.id] = provider.name
    }
    return map
  }, [approvedProviders])

  const availableCourses = useMemo(
    () => courses.filter((course) => course.status === 'AVAILABLE'),
    [courses],
  )

  const topPopularCourseIds = useMemo(() => {
    const sorted = [...availableCourses].sort(
      (a, b) => b.enrolledCount - a.enrolledCount,
    )
    return new Set(sorted.slice(0, 3).map((course) => course.id))
  }, [availableCourses])

  const allSkills = useMemo(() => {
    const seen = new Map<string, string>()
    for (const course of availableCourses) {
      for (const skill of course.skills) {
        const key = skill.trim().toLowerCase()
        if (!seen.has(key)) {
          seen.set(key, skill)
        }
      }
    }
    return [...seen.values()].sort((a, b) => {
      const aGap = uncoveredSkillKeys.has(a.trim().toLowerCase()) ? 0 : 1
      const bGap = uncoveredSkillKeys.has(b.trim().toLowerCase()) ? 0 : 1
      if (aGap !== bGap) return aGap - bGap
      return a.localeCompare(b)
    })
  }, [availableCourses, uncoveredSkillKeys])

  const filteredAndSortedCourses = useMemo(() => {
    const normalizedSearch = courseSearch.trim().toLowerCase()
    const selectedSkillKeys = selectedSkills.map((s) => s.trim().toLowerCase())

    const filtered = availableCourses.filter((course) => {
      if (
        selectedProviderId !== 'all' &&
        course.providerId !== selectedProviderId
      ) {
        return false
      }

      if (normalizedSearch) {
        const matchesText =
          course.name.toLowerCase().includes(normalizedSearch) ||
          course.description.toLowerCase().includes(normalizedSearch) ||
          course.providerName.toLowerCase().includes(normalizedSearch) ||
          course.skills.some((skill) =>
            skill.toLowerCase().includes(normalizedSearch),
          )
        if (!matchesText) return false
      }

      if (selectedSkillKeys.length > 0) {
        const courseSkillKeys = new Set(
          course.skills.map((s) => s.trim().toLowerCase()),
        )
        const matchesSkills = matchAllSkills
          ? selectedSkillKeys.every((key) => courseSkillKeys.has(key))
          : selectedSkillKeys.some((key) => courseSkillKeys.has(key))
        if (!matchesSkills) return false
      }

      return true
    })

    const countGapMatches = (course: CatalogCourse) =>
      course.skills.filter((s) =>
        uncoveredSkillKeys.has(s.trim().toLowerCase()),
      ).length

    return [...filtered].sort((a, b) => {
      if (sortBy === 'popular') {
        if (b.enrolledCount !== a.enrolledCount) {
          return b.enrolledCount - a.enrolledCount
        }
        return b.avgRating - a.avgRating
      }
      if (sortBy === 'recommended') {
        const gapDiff = countGapMatches(b) - countGapMatches(a)
        if (gapDiff !== 0) return gapDiff
        return b.avgRating - a.avgRating
      }
      if (sortBy === 'rating') {
        if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating
        return b.enrolledCount - a.enrolledCount
      }
      if (a.durationDays !== b.durationDays) {
        return a.durationDays - b.durationDays
      }
      return b.avgRating - a.avgRating
    })
  }, [
    availableCourses,
    courseSearch,
    matchAllSkills,
    selectedProviderId,
    selectedSkills,
    sortBy,
    uncoveredSkillKeys,
  ])

  const hasActiveFilters =
    courseSearch.trim().length > 0 ||
    selectedProviderId !== 'all' ||
    selectedSkills.length > 0

  const handleCopyActiveFilters = async () => {
    const summary = [
      `Course query: ${courseSearch.trim() || 'Any'}`,
      `Provider: ${providerLabelMap[selectedProviderId] ?? 'All course providers'}`,
      `Skills: ${selectedSkills.length > 0 ? selectedSkills.join(', ') : 'Any'}`,
    ].join(', ')
    try {
      await navigator.clipboard.writeText(summary)
      setCopiedFilters(true)
      toast.success('Filter criteria copied to clipboard.')
      setTimeout(() => setCopiedFilters(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RiBookOpenLine className="size-4 text-primary" />
              All Courses
              <span className="text-xs font-normal text-muted-foreground">
                ({filteredAndSortedCourses.length} of {availableCourses.length})
              </span>
            </CardTitle>
            <CardDescription className="mt-1">
              Sort by popularity or filter by course title, provider, and
              target skills.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) setSortBy(value as CourseSortOption)
              }}
            >
              <SelectTrigger
                className="w-full sm:w-48"
                aria-label="Sort courses"
              >
                <SelectValue>
                  {(value: string | null) =>
                    SORT_LABELS[(value as CourseSortOption) ?? 'popular'] ??
                    SORT_LABELS.popular
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sort Courses</SelectLabel>
                  <SelectItem value="popular">Most Popular Courses</SelectItem>
                  <SelectItem value="recommended">Best Skill Match</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="duration">Shortest Duration</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch courses layout"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 rounded-lg border bg-muted/20 p-3">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={courseSearch}
                onChange={(event) => {
                  onCourseSearchChange(event.target.value)
                  setEmptyFilterAlertDismissed(false)
                }}
                placeholder="Filter by course title, keyword, or topic..."
                aria-label="Filter by course"
                className="pl-8 pr-8"
              />
              {courseSearch ? (
                <ActionTooltip label="Clear course filter">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => onCourseSearchChange('')}
                    aria-label="Clear course search"
                    className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <RiCloseLine className="size-3.5" />
                  </Button>
                </ActionTooltip>
              ) : null}
            </div>

            <div className="md:col-span-4">
              <Select
                value={selectedProviderId}
                onValueChange={(value) => {
                  onProviderChange(value ?? 'all')
                  setEmptyFilterAlertDismissed(false)
                }}
              >
                <SelectTrigger
                  className="w-full"
                  aria-label="Filter by course provider"
                >
                  <SelectValue placeholder="Filter by course provider">
                    {(value: string | null) =>
                      providerLabelMap[value ?? 'all'] ??
                      'All course providers'
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Course Providers</SelectLabel>
                    <SelectItem value="all">All course providers</SelectItem>
                    {approvedProviders.map((provider) => (
                      <SelectItem key={provider.id} value={provider.id}>
                        {provider.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-end md:col-span-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={!hasActiveFilters}
                onClick={() => {
                  onClearFilters()
                  setEmptyFilterAlertDismissed(false)
                }}
              >
                <RiCloseLine />
                Clear Filters
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t pt-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <RiFilter3Line className="size-3.5" />
                Filter by skills
                {selectedSkills.length > 0 ? (
                  <span>({selectedSkills.length} selected)</span>
                ) : null}
              </span>

              {selectedSkills.length > 1 ? (
                <ActionTooltip
                  label={
                    matchAllSkills
                      ? 'Requires every selected skill'
                      : 'Matches any selected skill'
                  }
                >
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => setMatchAllSkills((prev) => !prev)}
                  >
                    Mode: {matchAllSkills ? 'Match All' : 'Match Any'}
                  </Button>
                </ActionTooltip>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {allSkills.map((skill) => {
                const isSelected = selectedSkills.some(
                  (item) => item.toLowerCase() === skill.toLowerCase(),
                )
                const isUncoveredGap = uncoveredSkillKeys.has(
                  skill.trim().toLowerCase(),
                )
                return (
                  <Button
                    key={skill}
                    type="button"
                    size="xs"
                    variant={isSelected ? 'default' : 'outline'}
                    onClick={() => {
                      onToggleSkill(skill)
                      setEmptyFilterAlertDismissed(false)
                    }}
                    className={
                      !isSelected && isUncoveredGap
                        ? 'border-primary/40 bg-primary/5 text-foreground hover:bg-primary/15'
                        : !isSelected
                          ? 'text-muted-foreground hover:text-foreground'
                          : undefined
                    }
                  >
                    {isSelected ? <RiCheckLine className="size-3" /> : null}
                    {skill}
                  </Button>
                )
              })}
            </div>
          </div>
        </div>

        {filteredAndSortedCourses.length === 0 ? (
          emptyFilterAlertDismissed ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-6 text-center">
              <p className="text-xs text-muted-foreground">
                No courses match the active filters.
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => setEmptyFilterAlertDismissed(false)}
                >
                  Show Alert
                </Button>
                <Button
                  type="button"
                  size="xs"
                  onClick={() => {
                    onClearFilters()
                    setEmptyFilterAlertDismissed(false)
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          ) : (
            <Alert
              variant="default"
              onClose={() => setEmptyFilterAlertDismissed(true)}
              closeLabel="Close empty course filter alert"
            >
              <RiAlertLine />
              <AlertTitle>No matching courses found</AlertTitle>
              <AlertDescription className="flex flex-col gap-2.5">
                <span>
                  Adjust your course search text, provider filter, or selected
                  skills to view matching courses.
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="xs"
                    onClick={() => {
                      onClearFilters()
                      setEmptyFilterAlertDismissed(false)
                    }}
                  >
                    Reset All Filters
                  </Button>
                  <ActionTooltip label="Copy active filter criteria">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleCopyActiveFilters}
                    >
                      {copiedFilters ? <RiCheckLine /> : <RiFileCopyLine />}
                      {copiedFilters ? 'Copied' : 'Copy'}
                    </Button>
                  </ActionTooltip>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => setEmptyFilterAlertDismissed(true)}
                  >
                    OK
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'
                : 'flex flex-col gap-2.5'
            }
          >
            <AnimatePresence mode="popLayout">
              {filteredAndSortedCourses.map((course) => {
                const isEnrolled = enrolledCourseIds.has(course.id)
                const isPopular = topPopularCourseIds.has(course.id)

                return (
                  <InteractiveCardFrame
                    key={course.id}
                    className={
                      viewMode === 'grid'
                        ? 'flex flex-col justify-between gap-3 rounded-lg border bg-card p-3.5'
                        : 'flex flex-col gap-3 rounded-lg border bg-card p-3.5 md:flex-row md:items-center md:justify-between'
                    }
                  >
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs md:justify-start">
                      <span className="text-muted-foreground">
                        {course.level}
                        {isPopular ? ' (Popular)' : ''}
                      </span>
                      {isEnrolled ? (
                        <span className="inline-flex items-center gap-1 font-medium text-primary">
                          <RiCheckboxCircleLine className="size-3.5" />
                          Enrolled
                        </span>
                      ) : null}
                    </div>

                    <div>
                      <h3 className="text-sm leading-snug font-semibold">
                        {course.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {course.providerName}
                      </p>
                    </div>

                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {course.description}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        Skills:{' '}
                      </span>
                      {course.skills.map((skill, index) => {
                        const isGap = uncoveredSkillKeys.has(
                          skill.trim().toLowerCase(),
                        )
                        const isMatchedFilter = selectedSkills.some(
                          (item) => item.toLowerCase() === skill.toLowerCase(),
                        )
                        return (
                          <span
                            key={skill}
                            className={
                              isMatchedFilter || isGap
                                ? 'font-medium text-foreground'
                                : undefined
                            }
                          >
                            {index > 0 ? ', ' : ''}
                            {skill}
                          </span>
                        )
                      })}
                    </p>
                  </div>

                  <div
                    className={
                      viewMode === 'grid'
                        ? 'flex flex-col gap-2.5 border-t pt-2.5'
                        : 'flex shrink-0 flex-col gap-2 md:items-end'
                    }
                  >
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <RiStarFill className="size-3.5 text-amber-500" />
                        {course.avgRating.toFixed(1)}
                      </span>
                      <span className="flex items-center gap-1">
                        <RiUserFollowLine className="size-3.5" />
                        {course.enrolledCount.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <RiTimeLine className="size-3.5" />
                        {course.durationDays}d
                      </span>
                      <span className="flex items-center gap-1">
                        <RiPlayCircleLine className="size-3.5" />
                        {course.videosCount} videos
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        className={viewMode === 'grid' ? 'flex-1' : undefined}
                        onClick={() => onInspectCourse(course)}
                      >
                        Details
                      </Button>
                      {isEnrolled ? (
                        <Button
                          type="button"
                          size="xs"
                          variant="secondary"
                          className={viewMode === 'grid' ? 'flex-1' : undefined}
                          disabled
                        >
                          <RiCheckboxCircleLine />
                          Enrolled
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="xs"
                          className={viewMode === 'grid' ? 'flex-1' : undefined}
                          onClick={() => onEnroll(course)}
                        >
                          <RiAddLine />
                          Enroll
                        </Button>
                      )}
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
