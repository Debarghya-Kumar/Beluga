import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiAwardLine,
  RiBookOpenLine,
  RiBriefcaseLine,
  RiCloseLine,
  RiEyeLine,
  RiForbidLine,
  RiGraduationCapLine,
  RiMapPinLine,
  RiPhoneLine,
  RiRestartLine,
  RiSearchLine,
  RiUserForbidLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { QUALIFICATION_LABELS } from '@/features/student/profile/student-profile-data'
import { useViewMode } from '@/lib/preferences'
import { getInitials } from '@/lib/utils'
import { ROUTES } from '@/routes/route-registry'
import type { AdminStudentDetail } from '@/types/admin'

type StudentSortOption =
  | 'updated'
  | 'enrollments'
  | 'completed'
  | 'created'
  | 'name'

const SORT_LABELS: Record<StudentSortOption, string> = {
  updated: 'Recently Updated',
  enrollments: 'Most Enrollments',
  completed: 'Most Completed',
  created: 'Newest Registered',
  name: 'Student Name (A-Z)',
}

interface AdminStudentsSectionProps {
  students: AdminStudentDetail[]
  onInspectStudent: (student: AdminStudentDetail) => void
  onKickStudent: (student: AdminStudentDetail) => void
  onRestoreDemoStudents: () => void
}

export function AdminStudentsSection({
  students,
  onInspectStudent,
  onKickStudent,
  onRestoreDemoStudents,
}: AdminStudentsSectionProps) {
  const [search, setSearch] = useState('')
  const [employmentFilter, setEmploymentFilter] = useState<string>('ALL')
  const [sortBy, setSortBy] = useState<StudentSortOption>('updated')
  const [viewMode, setViewMode] = useViewMode('admin-students-view', 'grid')

  const employmentOptions = useMemo(
    () =>
      Array.from(
        new Set(students.map((s) => s.employmentStatus).filter(Boolean)),
      ).sort(),
    [students],
  )

  const employmentLabelMap = useMemo(() => {
    const map: Record<string, string> = { ALL: 'All Employment Statuses' }
    for (const status of employmentOptions) {
      map[status] = status
    }
    return map
  }, [employmentOptions])

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return students
      .filter((student) => {
        if (
          employmentFilter !== 'ALL' &&
          student.employmentStatus !== employmentFilter
        ) {
          return false
        }
        if (!query) return true
        const coursesText = student.enrollments
          .map((e) => `${e.courseName} ${e.providerName}`)
          .join(' ')
        const haystack = [
          student.id,
          student.name,
          student.currentRole,
          student.employer ?? '',
          student.employmentStatus,
          student.primaryPhone,
          student.presentAddress.city,
          student.presentAddress.state,
          QUALIFICATION_LABELS[student.lastQualification],
          coursesText,
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(query)
      })
      .sort((a, b) => {
        if (sortBy === 'updated') {
          return b.updatedAt.localeCompare(a.updatedAt)
        }
        if (sortBy === 'enrollments') {
          if (b.enrollments.length !== a.enrollments.length) {
            return b.enrollments.length - a.enrollments.length
          }
          return b.updatedAt.localeCompare(a.updatedAt)
        }
        if (sortBy === 'completed') {
          const aDone = a.enrollments.filter(
            (e) => e.status === 'COMPLETED',
          ).length
          const bDone = b.enrollments.filter(
            (e) => e.status === 'COMPLETED',
          ).length
          if (bDone !== aDone) return bDone - aDone
          return b.enrollments.length - a.enrollments.length
        }
        if (sortBy === 'created') {
          return b.createdAt.localeCompare(a.createdAt)
        }
        return a.name.localeCompare(b.name)
      })
  }, [employmentFilter, search, sortBy, students])

  const hasActiveFilters =
    search.trim().length > 0 || employmentFilter !== 'ALL'

  const clearFilters = () => {
    setSearch('')
    setEmploymentFilter('ALL')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RiGraduationCapLine className="size-4 text-primary" />
              Students ({filteredStudents.length})
            </CardTitle>
            <CardDescription>
              Inspect student profiles, employer details, course enrollments by
              status, and platform kick actions
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) setSortBy(value as StudentSortOption)
              }}
            >
              <SelectTrigger
                className="w-full sm:w-48"
                aria-label="Sort students"
              >
                <SelectValue>
                  {(value: string | null) =>
                    SORT_LABELS[(value as StudentSortOption) ?? 'updated'] ??
                    SORT_LABELS.updated
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sort Students</SelectLabel>
                  <SelectItem value="updated">Recently Updated</SelectItem>
                  <SelectItem value="enrollments">Most Enrollments</SelectItem>
                  <SelectItem value="completed">Most Completed</SelectItem>
                  <SelectItem value="created">Newest Registered</SelectItem>
                  <SelectItem value="name">Student Name (A-Z)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch students layout"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-2.5 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
          <div className="relative md:col-span-7">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by student name, ID, role, employer, city, or course..."
              aria-label="Search students"
              className="pl-8 pr-8"
            />
            {search ? (
              <ActionTooltip label="Clear search query">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <RiCloseLine />
                </Button>
              </ActionTooltip>
            ) : null}
          </div>

          <div className="flex items-center gap-2 md:col-span-5">
            <Select
              value={employmentFilter}
              onValueChange={(value) => {
                if (value) setEmploymentFilter(value)
              }}
            >
              <SelectTrigger
                className="w-full"
                aria-label="Filter by employment status"
              >
                <SelectValue>
                  {(value: string | null) =>
                    employmentLabelMap[value ?? 'ALL'] ??
                    'All Employment Statuses'
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Employment Status</SelectLabel>
                  <SelectItem value="ALL">All Employment Statuses</SelectItem>
                  {employmentOptions.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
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

        {students.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed p-10 text-center">
            <RiGraduationCapLine className="size-7 text-muted-foreground" />
            <p className="text-sm font-semibold text-foreground">
              No active student profiles right now
            </p>
            <p className="max-w-md text-xs text-muted-foreground">
              Inspect kicked learner accounts in the Kicked moderation page or
              restore the sample student directory.
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              <Link
                to={ROUTES.admin.kicked}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
              >
                Open Kicked
              </Link>
              <Button
                type="button"
                size="xs"
                variant="secondary"
                onClick={onRestoreDemoStudents}
              >
                <RiRestartLine />
                Restore Sample Students
              </Button>
            </div>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">
              No students match your filters
            </p>
            <p className="text-xs text-muted-foreground">
              Try adjusting your search keywords or employment status filter.
            </p>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={clearFilters}
            >
              Reset Filters
            </Button>
          </div>
        ) : viewMode === 'list' ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Role &amp; Employer</TableHead>
                  <TableHead>Qualification</TableHead>
                  <TableHead>Enrollments</TableHead>
                  <TableHead>Account Dates</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => {
                  const activeCount = student.enrollments.filter(
                    (e) => e.status === 'IN_PROGRESS',
                  ).length
                  const completedCount = student.enrollments.filter(
                    (e) => e.status === 'COMPLETED',
                  ).length
                  const kickedCount = student.enrollments.filter(
                    (e) => e.status === 'KICKED',
                  ).length

                  return (
                    <TableRow key={student.id}>
                      <TableCell className="whitespace-normal">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-8 shrink-0">
                            <AvatarFallback className="text-xs">
                              {getInitials(student.name, 'ST')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-foreground">
                                {student.name}
                              </span>
                              <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                              >
                                {student.id}
                              </Badge>
                            </div>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {student.presentAddress.city},{' '}
                              {student.presentAddress.state} ·{' '}
                              {student.primaryPhone}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-normal text-xs">
                        <div className="font-medium text-foreground">
                          {student.currentRole}
                        </div>
                        <div className="text-muted-foreground">
                          {student.employmentStatus}
                          {student.employer ? ` · ${student.employer}` : ''}
                        </div>
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        {QUALIFICATION_LABELS[student.lastQualification]}
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1 text-[11px] tabular-nums">
                          <Badge variant="secondary">
                            {activeCount} active
                          </Badge>
                          <Badge variant="outline">{completedCount} done</Badge>
                          {kickedCount > 0 ? (
                            <Badge variant="destructive">
                              {kickedCount} kicked
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        <div>Created {student.createdAt}</div>
                        <div>Updated {student.updatedAt}</div>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => onInspectStudent(student)}
                          >
                            <RiEyeLine />
                            Inspect
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => onKickStudent(student)}
                          >
                            <RiForbidLine />
                            Kick
                          </Button>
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
              {filteredStudents.map((student) => {
                const activeCount = student.enrollments.filter(
                  (e) => e.status === 'IN_PROGRESS',
                ).length
                const completedCount = student.enrollments.filter(
                  (e) => e.status === 'COMPLETED',
                ).length
                const kickedCount = student.enrollments.filter(
                  (e) => e.status === 'KICKED',
                ).length

                return (
                  <InteractiveCardFrame
                    key={student.id}
                    className="flex flex-col justify-between gap-3.5 rounded-lg border bg-card p-4"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar className="size-9 shrink-0">
                            <AvatarFallback className="text-xs">
                              {getInitials(student.name, 'ST')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-sm font-semibold text-foreground">
                                {student.name}
                              </span>
                              <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                              >
                                {student.id}
                              </Badge>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {student.currentRole}
                            </p>
                          </div>
                        </div>

                        <Badge variant="outline" className="shrink-0 text-[10px]">
                          {QUALIFICATION_LABELS[student.lastQualification]}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 text-xs text-muted-foreground sm:grid-cols-2">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <RiBriefcaseLine className="size-3.5 shrink-0 text-primary" />
                          <span className="truncate text-foreground">
                            {student.employer ?? student.employmentStatus}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 truncate tabular-nums">
                          <RiPhoneLine className="size-3.5 shrink-0" />
                          <span className="truncate">
                            {student.primaryPhone}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 truncate sm:col-span-2">
                          <RiMapPinLine className="size-3.5 shrink-0" />
                          <span className="truncate">
                            {student.presentAddress.city},{' '}
                            {student.presentAddress.district},{' '}
                            {student.presentAddress.state}
                          </span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                          <Badge variant="secondary">
                            <RiBookOpenLine />
                            {activeCount} in progress
                          </Badge>
                          <Badge variant="outline">
                            <RiAwardLine />
                            {completedCount} completed
                          </Badge>
                          {kickedCount > 0 ? (
                            <Badge variant="destructive">
                              {kickedCount} course kicked
                            </Badge>
                          ) : null}
                        </div>

                        <span className="text-[11px] text-muted-foreground tabular-nums">
                          Updated {student.updatedAt}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => onInspectStudent(student)}
                      >
                        <RiEyeLine />
                        Inspect &amp; Enrollments
                      </Button>

                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => onKickStudent(student)}
                      >
                        <RiUserForbidLine />
                        Kick Student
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
