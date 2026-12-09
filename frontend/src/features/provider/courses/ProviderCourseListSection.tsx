import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiAddLine,
  RiArrowRightLine,
  RiAwardLine,
  RiBookOpenLine,
  RiCloseLine,
  RiFilePdf2Line,
  RiFilmLine,
  RiSearchLine,
  RiStarFill,
  RiTimeLine,
  RiUserFollowLine,
} from '@remixicon/react'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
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
import {
  COURSE_LEVEL_OPTIONS,
  COURSE_STATUS_LABELS,
} from '@/features/provider/courses/provider-courses-data'
import { useViewMode } from '@/hooks/useViewMode'
import type { CourseDifficulty, CourseStatus, ProviderCourse } from '@/types/provider'

type ProviderCourseSort = 'rating' | 'enlisted' | 'duration' | 'name'
type StatusFilter = 'ALL' | CourseStatus
type LevelFilter = 'ALL' | CourseDifficulty

const SORT_LABELS: Record<ProviderCourseSort, string> = {
  rating: 'Highest Rated',
  enlisted: 'Most Enlisted Students',
  duration: 'Shortest Duration',
  name: 'Alphabetical (A-Z)',
}

const STATUS_FILTER_LABELS: Record<StatusFilter, string> = {
  ALL: 'All statuses',
  AVAILABLE: 'Available only',
  DISCONTINUED: 'Discontinued only',
  SUSPENDED_UNTRUSTED_PROVIDER: 'Suspended',
}

interface ProviderCourseListSectionProps {
  courses: ProviderCourse[]
  onSelectCourse: (courseId: string) => void
  onOpenAddCourse: () => void
}

export function ProviderCourseListSection({
  courses,
  onSelectCourse,
  onOpenAddCourse,
}: ProviderCourseListSectionProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL')
  const [sortBy, setSortBy] = useState<ProviderCourseSort>('rating')
  const [viewMode, setViewMode] = useViewMode('provider-courses-list', 'grid')

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase()

    return courses
      .filter((course) => {
        if (statusFilter !== 'ALL' && course.status !== statusFilter) {
          return false
        }
        if (levelFilter !== 'ALL' && course.level !== levelFilter) {
          return false
        }
        if (!query) return true

        const haystack = [
          course.name,
          course.description,
          course.level,
          ...course.skills,
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(query)
      })
      .sort((a, b) => {
        if (sortBy === 'rating') {
          if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating
          return b.students.length - a.students.length
        }
        if (sortBy === 'enlisted') {
          const aCount = a.students.filter((s) => s.status === 'ENLISTED').length
          const bCount = b.students.filter((s) => s.status === 'ENLISTED').length
          return bCount - aCount
        }
        if (sortBy === 'duration') {
          return a.durationDays - b.durationDays
        }
        return a.name.localeCompare(b.name)
      })
  }, [courses, search, statusFilter, levelFilter, sortBy])

  const hasActiveFilters =
    search.trim().length > 0 || statusFilter !== 'ALL' || levelFilter !== 'ALL'

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('ALL')
    setLevelFilter('ALL')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CardTitle className="flex items-center gap-2">
            <RiBookOpenLine className="size-4 text-primary" />
            All Provider Courses ({filteredCourses.length})
          </CardTitle>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) setSortBy(value as ProviderCourseSort)
              }}
            >
              <SelectTrigger
                className="w-full sm:w-48"
                aria-label="Sort provider courses"
              >
                <SelectValue>
                  {(value: string | null) =>
                    SORT_LABELS[(value as ProviderCourseSort) ?? 'rating'] ??
                    SORT_LABELS.rating
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sort Courses</SelectLabel>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="enlisted">
                    Most Enlisted Students
                  </SelectItem>
                  <SelectItem value="duration">Shortest Duration</SelectItem>
                  <SelectItem value="name">Alphabetical (A-Z)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch courses layout"
            />

            <Button type="button" size="sm" onClick={onOpenAddCourse}>
              <RiAddLine />
              Add Course
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-2.5 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search courses by title, topic, or skill..."
              aria-label="Search provider courses"
              className="pl-8 pr-8"
            />
            {search ? (
              <ActionTooltip label="Clear course search">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <RiCloseLine className="size-3.5" />
                </Button>
              </ActionTooltip>
            ) : null}
          </div>

          <div className="md:col-span-3">
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                if (value) setStatusFilter(value as StatusFilter)
              }}
            >
              <SelectTrigger className="w-full" aria-label="Filter by status">
                <SelectValue>
                  {(value: string | null) =>
                    STATUS_FILTER_LABELS[(value as StatusFilter) ?? 'ALL'] ??
                    STATUS_FILTER_LABELS.ALL
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Availability</SelectLabel>
                  <SelectItem value="ALL">All statuses</SelectItem>
                  <SelectItem value="AVAILABLE">Available only</SelectItem>
                  <SelectItem value="DISCONTINUED">Discontinued only</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <Select
              value={levelFilter}
              onValueChange={(value) => {
                if (value) setLevelFilter(value as LevelFilter)
              }}
            >
              <SelectTrigger className="w-full" aria-label="Filter by level">
                <SelectValue>
                  {(value: string | null) =>
                    value === 'ALL' || !value ? 'All levels' : value
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Difficulty Level</SelectLabel>
                  <SelectItem value="ALL">All levels</SelectItem>
                  {COURSE_LEVEL_OPTIONS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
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
                  onClick={clearFilters}
                >
                  Clear
                </Button>
              </ActionTooltip>
            ) : null}
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">No matching courses</p>
            <p className="text-xs text-muted-foreground">
              {hasActiveFilters
                ? 'Try clearing your search or status filters.'
                : 'Click Add Course to create your first course.'}
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={clearFilters}
              >
                Reset Filters
              </Button>
            ) : (
              <Button type="button" size="xs" onClick={onOpenAddCourse}>
                <RiAddLine />
                Add Course
              </Button>
            )}
          </div>
        ) : viewMode === 'list' ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course &amp; Skills</TableHead>
                  <TableHead>Level &amp; Status</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Content &amp; Enlisted</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCourses.map((course) => {
                  const activeStudentsCount = course.students.filter(
                    (student) => student.status === 'ENLISTED',
                  ).length
                  const isDiscontinued = course.status === 'DISCONTINUED'

                  return (
                    <TableRow key={course.id}>
                      <TableCell className="max-w-sm whitespace-normal">
                        <Button
                          type="button"
                          variant="link"
                          onClick={() => onSelectCourse(course.id)}
                          className="h-auto p-0 text-left text-sm font-semibold whitespace-normal text-foreground hover:text-primary"
                        >
                          {course.name}
                        </Button>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {course.skills.join(', ')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline">{course.level}</Badge>
                          <Badge
                            variant={
                              isDiscontinued ? 'destructive' : 'secondary'
                            }
                          >
                            {COURSE_STATUS_LABELS[course.status]}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        <div className="inline-flex items-center gap-1 text-xs font-semibold">
                          <RiStarFill className="size-3.5 text-amber-500" />
                          <span>
                            {course.avgRating > 0
                              ? course.avgRating.toFixed(1)
                              : 'New'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-normal text-xs text-muted-foreground tabular-nums">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span>{course.durationDays}d</span>
                          <span>{activeStudentsCount} enlisted</span>
                          <span>{course.videos.length} videos</span>
                          <span>{course.materials.length} PDF</span>
                          {course.certificateFileName ? (
                            <span className="inline-flex items-center gap-1 text-foreground">
                              <RiAwardLine className="size-3 text-primary" />
                              Cert
                            </span>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => onSelectCourse(course.id)}
                        >
                          Inspect Course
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
              {filteredCourses.map((course) => {
                const activeStudentsCount = course.students.filter(
                  (student) => student.status === 'ENLISTED',
                ).length
                const isDiscontinued = course.status === 'DISCONTINUED'

                const ratingBadge = (
                  <div
                    className="inline-flex w-fit shrink-0 items-center gap-1 rounded-md border bg-muted/40 px-2 py-1 text-xs font-semibold tabular-nums"
                    aria-label={`Average rating ${course.avgRating > 0 ? course.avgRating.toFixed(1) : 'unrated'}`}
                  >
                    <RiStarFill className="size-3.5 text-amber-500" />
                    <span>
                      {course.avgRating > 0
                        ? course.avgRating.toFixed(1)
                        : 'New'}
                    </span>
                  </div>
                )

                return (
                  <InteractiveCardFrame
                    key={course.id}
                    className="flex flex-col justify-between gap-3 rounded-lg border bg-card p-4"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline">{course.level}</Badge>
                            <Badge
                              variant={
                                isDiscontinued ? 'destructive' : 'secondary'
                              }
                            >
                              {COURSE_STATUS_LABELS[course.status]}
                            </Badge>
                          </div>

                          <Button
                            type="button"
                            variant="link"
                            onClick={() => onSelectCourse(course.id)}
                            className="mt-2 block h-auto p-0 text-left text-sm leading-snug font-semibold whitespace-normal text-foreground hover:text-primary"
                          >
                            {course.name}
                          </Button>
                        </div>

                        {ratingBadge}
                      </div>

                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {course.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {course.skills.map((skill) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="text-[11px] font-normal"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <RiTimeLine className="size-3.5" />
                          {course.durationDays}d
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <RiUserFollowLine className="size-3.5" />
                          {activeStudentsCount} enlisted
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <RiFilmLine className="size-3.5" />
                          {course.videos.length} videos
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <RiFilePdf2Line className="size-3.5" />
                          {course.materials.length} PDF
                        </span>
                        {course.certificateFileName ? (
                          <span className="inline-flex items-center gap-1 text-foreground">
                            <RiAwardLine className="size-3.5 text-primary" />
                            Certificate
                          </span>
                        ) : null}
                      </div>

                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => onSelectCourse(course.id)}
                      >
                        Inspect Course
                        <RiArrowRightLine />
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
