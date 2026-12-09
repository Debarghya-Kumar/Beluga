import {
  RiArrowRightLine,
  RiBookOpenLine,
  RiBriefcaseLine,
  RiCheckLine,
  RiFilePdf2Line,
  RiFilmLine,
  RiGroupLine,
  RiPencilLine,
  RiStarFill,
  RiTimeLine,
  RiUserFollowLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { AnimatedSection } from '@/components/shared/MotionPrimitives'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { COURSE_STATUS_LABELS } from '@/features/provider/courses/provider-courses-data'
import type { ProviderEvaluatedRole } from '@/features/provider/roles/provider-roles-data'
import { formatRoleExperience } from '@/features/student/roles/student-roles-data'
import { getInitials } from '@/lib/utils'
import { ROUTES } from '@/routes/route-registry'
import type { ProviderCourse, Trainer } from '@/types/provider'

interface ProviderOverviewSectionsProps {
  courses: ProviderCourse[]
  trainers: Trainer[]
  evaluatedRoles: ProviderEvaluatedRole[]
}

export function ProviderOverviewSections({
  courses,
  trainers,
  evaluatedRoles,
}: ProviderOverviewSectionsProps) {
  const totalVideos = courses.reduce((sum, c) => sum + c.videos.length, 0)
  const totalMaterials = courses.reduce((sum, c) => sum + c.materials.length, 0)
  const availableCoursesCount = courses.filter(
    (c) => c.status === 'AVAILABLE',
  ).length
  const discontinuedCoursesCount = courses.filter(
    (c) => c.status === 'DISCONTINUED',
  ).length

  const sortedCourses = [...courses].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'AVAILABLE' ? -1 : 1
    return b.avgRating - a.avgRating
  })

  const courseNameMap = new Map(courses.map((course) => [course.id, course.name]))
  const sortedTrainers = [...trainers].sort((a, b) => b.avgRating - a.avgRating)

  const highlightedRoles = [...evaluatedRoles]
    .sort((a, b) => b.role.payLpa - a.role.payLpa)
    .slice(0, 5)

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <AnimatedSection>
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <RiBookOpenLine className="size-4 text-primary" />
                  Courses Summary
                </CardTitle>
                <CardDescription>
                  {availableCoursesCount} available, {discontinuedCoursesCount}{' '}
                  discontinued · {totalVideos} ordered MP4 videos ·{' '}
                  {totalMaterials} study PDFs
                </CardDescription>
              </div>

              <Link
                to={ROUTES.provider.courses}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
              >
                Open Courses
                <RiArrowRightLine />
              </Link>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-2.5">
            {sortedCourses.map((course) => {
              const activeStudentsCount = course.students.filter(
                (student) => student.status === 'ENLISTED',
              ).length
              const isDiscontinued = course.status === 'DISCONTINUED'

              return (
                <div
                  key={course.id}
                  className="flex flex-col gap-2.5 rounded-lg border p-3.5 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`${ROUTES.provider.courses}?course=${course.id}`}
                        className="truncate text-sm font-semibold text-foreground transition-colors hover:text-primary hover:underline"
                      >
                        {course.name}
                      </Link>
                      <Badge variant="outline">{course.level}</Badge>
                      <Badge
                        variant={isDiscontinued ? 'destructive' : 'secondary'}
                      >
                        {COURSE_STATUS_LABELS[course.status]}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      Skills: {course.skills.join(', ')}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-foreground">
                      <RiStarFill className="size-3.5 text-amber-500" />
                      {course.avgRating > 0 ? course.avgRating.toFixed(1) : 'New'}
                    </span>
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
                      {course.videos.length} MP4
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <RiFilePdf2Line className="size-3.5" />
                      {course.materials.length} PDF
                    </span>
                    <Link
                      to={`${ROUTES.provider.courses}?course=${course.id}`}
                      className={buttonVariants({
                        variant: 'outline',
                        size: 'xs',
                      })}
                    >
                      Inspect
                      <RiArrowRightLine />
                    </Link>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </AnimatedSection>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AnimatedSection className="h-full">
          <Card className="h-full">
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <RiGroupLine className="size-4 text-primary" />
                    Trainers Summary
                  </CardTitle>
                  <CardDescription>
                    {trainers.length} instructors · assigned courses and
                    average ratings
                  </CardDescription>
                </div>

                <Link
                  to={ROUTES.provider.trainers}
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'xs',
                  })}
                >
                  Open Trainers
                  <RiArrowRightLine />
                </Link>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-2.5">
              {sortedTrainers.map((trainer) => {
                const assignedNames = trainer.courseIds
                  .map((id) => courseNameMap.get(id))
                  .filter((name): name is string => Boolean(name))

                return (
                  <div
                    key={trainer.id}
                    className="flex flex-col gap-2.5 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <Avatar className="size-9 shrink-0">
                        <AvatarFallback>
                          {getInitials(trainer.name, 'TR')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {trainer.name}
                          </span>
                          <Badge
                            variant="outline"
                            className="font-mono text-[11px]"
                          >
                            {trainer.id}
                          </Badge>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {trainer.qualifications}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {assignedNames.length > 0
                            ? `Teaching: ${assignedNames.join(', ')}`
                            : 'No courses assigned yet'}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                      <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-0.5 text-xs font-semibold tabular-nums">
                        <RiStarFill className="size-3 text-amber-500" />
                        {trainer.avgRating > 0
                          ? trainer.avgRating.toFixed(1)
                          : 'New'}
                      </span>
                      <Link
                        to={`${ROUTES.provider.trainers}?edit=${trainer.id}`}
                        className={buttonVariants({
                          variant: 'outline',
                          size: 'xs',
                        })}
                        aria-label={`Edit ${trainer.name}`}
                      >
                        <RiPencilLine />
                        Edit
                      </Link>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </AnimatedSection>

        <AnimatedSection className="h-full">
          <Card className="h-full">
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <RiBriefcaseLine className="size-4 text-primary" />
                    All Roles &amp; Market Fit
                  </CardTitle>
                  <CardDescription>
                    Highest-paying roles vs skills covered by your active
                    courses
                  </CardDescription>
                </div>

                <Link
                  to={ROUTES.provider.allRoles}
                  className={buttonVariants({ variant: 'outline', size: 'xs' })}
                >
                  Open All Roles
                  <RiArrowRightLine />
                </Link>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-2.5">
              {highlightedRoles.map((entry) => {
                const { role, coveredSkills, missingSkills, coveragePercent } =
                  entry

                return (
                  <div
                    key={role.id}
                    className="flex flex-col gap-2 rounded-lg border p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {role.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {role.category} ·{' '}
                          {formatRoleExperience(role.experienceYears)}
                        </p>
                      </div>

                      <Badge variant="outline" className="font-semibold tabular-nums">
                        {role.payLpa} LPA
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Progress
                        value={coveragePercent}
                        className="h-1.5 flex-1"
                      />
                      <span className="shrink-0 tabular-nums">
                        {coveredSkills.length}/{role.requiredSkills.length} (
                        {coveragePercent}%)
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {coveredSkills.map((skill) => (
                        <Badge
                          key={skill}
                          variant="secondary"
                          className="gap-1 text-[10px] font-normal"
                        >
                          <RiCheckLine className="size-3 text-primary" />
                          {skill}
                        </Badge>
                      ))}
                      {missingSkills.slice(0, 3).map((skill) => (
                        <Badge
                          key={skill}
                          variant="outline"
                          className="text-[10px] font-normal text-muted-foreground"
                        >
                          {skill} (gap)
                        </Badge>
                      ))}
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  )
}
