import { useMemo, useState } from 'react'
import {
  RiArrowRightLine,
  RiBuildingLine,
  RiMapPinLine,
  RiSearchLine,
  RiStarFill,
  RiTimeLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { Cta34 } from '@/components/cta34'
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
import type { CourseDifficulty } from '@/features/student/courses/student-courses-data'
import {
  PUBLIC_ALL_COURSES,
  PUBLIC_ALL_PROVIDERS,
  PUBLIC_ALL_ROLES,
} from '@/public/public-marketing-data'
import { PublicSectionHeader } from '@/public/PublicPageSections'
import { ROUTES } from '@/routes/paths'

const DIFFICULTY_FILTERS: ReadonlyArray<'All' | CourseDifficulty> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
]

export default function CoursesShowcasePage() {
  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState<'All' | CourseDifficulty>('All')

  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return PUBLIC_ALL_COURSES.filter((course) => {
      if (difficulty !== 'All' && course.level !== difficulty) {
        return false
      }
      if (!normalizedQuery) return true
      return (
        course.name.toLowerCase().includes(normalizedQuery) ||
        course.providerName.toLowerCase().includes(normalizedQuery) ||
        course.description.toLowerCase().includes(normalizedQuery) ||
        course.skills.some((skill) =>
          skill.toLowerCase().includes(normalizedQuery),
        )
      )
    })
  }, [difficulty, query])

  return (
    <>
      <section className="border-b py-20 sm:py-24">
        <div className="container mx-auto px-4 text-center sm:px-6">
          <div className="mx-auto max-w-3xl space-y-5">
            <Badge variant="secondary">Open Public Catalog</Badge>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              Courses, providers, and target IT career roles
            </h1>
            <p className="text-balance text-muted-foreground sm:text-lg">
              Browse every skill-tagged program, accredited training institute,
              and role benchmark in Beluga with zero login required.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container mx-auto space-y-8 px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Active Courses ({filteredCourses.length})
              </h2>
              <p className="text-sm text-muted-foreground">
                Search by course title, provider, or technical skill tag.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <search className="relative w-full sm:w-64">
                <label htmlFor="public-course-search" className="sr-only">
                  Search courses or skills
                </label>
                <RiSearchLine
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="public-course-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search Kubernetes, Java, AWS..."
                  className="pl-9"
                />
              </search>

              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter by course level"
              >
                {DIFFICULTY_FILTERS.map((level) => (
                  <Button
                    key={level}
                    type="button"
                    size="sm"
                    variant={difficulty === level ? 'default' : 'outline'}
                    aria-pressed={difficulty === level}
                    onClick={() => setDifficulty(level)}
                  >
                    {level}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <p className="text-base font-medium">
                  No courses matched your filter
                </p>
                <p className="text-sm text-muted-foreground">
                  Clear the search query or switch back to all difficulty
                  levels.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery('')
                    setDifficulty('All')
                  }}
                >
                  Reset Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => (
                <Card key={course.id} className="flex flex-col justify-between">
                  <CardHeader className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline">{course.level}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                        <RiStarFill
                          className="size-3.5 fill-yellow-400 text-yellow-400"
                          aria-hidden="true"
                        />
                        {course.avgRating.toFixed(1)}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{course.name}</CardTitle>
                    <CardDescription className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-1 font-medium text-foreground/80">
                        <RiBuildingLine
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        {course.providerName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <RiTimeLine className="size-3.5" aria-hidden="true" />
                        {course.durationDays} days
                      </span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex flex-col gap-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {course.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {course.skills.map((skill) => (
                        <Badge
                          key={skill}
                          variant="secondary"
                          className="font-normal"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                    <Link
                      to={`${ROUTES.public.register}?role=student`}
                      className={buttonVariants({
                        variant: 'outline',
                        size: 'sm',
                      })}
                    >
                      <span>Sign up to enroll</span>
                      <RiArrowRightLine className="size-4" aria-hidden="true" />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="roles" className="scroll-mt-20 border-t bg-muted/20 py-20">
        <div className="container mx-auto space-y-12 px-4 sm:px-6">
          <PublicSectionHeader
            eyebrow="Target IT Roles"
            title="Industry role benchmarks and skill requirements"
            description="Every role in Beluga maps exact skill requirements to verified courses so learners know where they stand."
          />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PUBLIC_ALL_ROLES.map((role) => (
              <Card key={role.id} className="flex flex-col justify-between">
                <CardHeader className="space-y-2">
                  <Badge variant="secondary" className="w-fit">
                    {role.category}
                  </Badge>
                  <CardTitle className="text-base">{role.title}</CardTitle>
                  <CardDescription className="text-xs">
                    {role.payLpa} LPA avg ·{' '}
                    {role.experienceYears === 0
                      ? 'Entry level'
                      : `${role.experienceYears}+ yrs exp`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {role.requiredSkills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="outline"
                        className="font-normal"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="providers" className="scroll-mt-20 border-t py-20">
        <div className="container mx-auto space-y-12 px-4 sm:px-6">
          <PublicSectionHeader
            eyebrow="Accredited Network"
            title="Verified Course Providers"
            description="Private academies and government polytechnics vetted before publishing courses to trainees."
          />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PUBLIC_ALL_PROVIDERS.map((provider) => (
              <Card key={provider.id}>
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        provider.providerType === 'GOVERNMENT'
                          ? 'secondary'
                          : 'outline'
                      }
                    >
                      {provider.providerType === 'GOVERNMENT'
                        ? 'Government Institute'
                        : 'Private Academy'}
                    </Badge>
                  </div>
                  <CardTitle className="text-base">{provider.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1 text-xs">
                    <RiMapPinLine className="size-3.5" aria-hidden="true" />
                    <span>
                      {provider.city}, {provider.state}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {provider.tagline}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Cta34 />
    </>
  )
}
