import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiAddLine,
  RiBookOpenLine,
  RiCheckLine,
  RiCheckboxCircleLine,
  RiFileCopyLine,
  RiSparklingLine,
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
import type { CatalogCourse } from '@/features/student/courses/student-courses-data'
import { computeSkillStats } from '@/features/student/dashboard/student-skill-utils'
import type { CareerRole } from '@/types/common'

interface RecommendedCoursesSectionProps {
  courses: CatalogCourse[]
  selectedRoles: CareerRole[]
  coveredSkills: string[]
  enrolledCourseIds: Set<string>
  onEnroll: (course: CatalogCourse) => void
  onInspectCourse: (course: CatalogCourse) => void
  onQuickFilterSkill: (skill: string) => void
}

interface RankedRecommendation {
  course: CatalogCourse
  matchedUncoveredSkills: string[]
}

export function RecommendedCoursesSection({
  courses,
  selectedRoles,
  coveredSkills,
  enrolledCourseIds,
  onEnroll,
  onInspectCourse,
  onQuickFilterSkill,
}: RecommendedCoursesSectionProps) {
  const [alertDismissed, setAlertDismissed] = useState(false)
  const [copiedSummary, setCopiedSummary] = useState(false)
  const [viewMode, setViewMode] = useViewMode('courses-recommended', 'grid')

  const uncoveredSkills = useMemo(() => {
    const stats = computeSkillStats(selectedRoles, coveredSkills)
    const seen = new Set<string>()
    const result: string[] = []
    for (const roleStat of stats.perRole) {
      for (const skill of roleStat.left) {
        const key = skill.trim().toLowerCase()
        if (!seen.has(key)) {
          seen.add(key)
          result.push(skill)
        }
      }
    }
    return result
  }, [coveredSkills, selectedRoles])

  const recommendations = useMemo<RankedRecommendation[]>(() => {
    if (uncoveredSkills.length === 0) return []
    const missingMap = new Map(
      uncoveredSkills.map((skill) => [skill.trim().toLowerCase(), skill]),
    )

    const scored: RankedRecommendation[] = []
    for (const course of courses) {
      if (course.status !== 'AVAILABLE' || enrolledCourseIds.has(course.id)) {
        continue
      }
      const matched: string[] = []
      for (const skill of course.skills) {
        const canonical = missingMap.get(skill.trim().toLowerCase())
        if (canonical && !matched.includes(canonical)) {
          matched.push(canonical)
        }
      }
      if (matched.length > 0) {
        scored.push({ course, matchedUncoveredSkills: matched })
      }
    }

    scored.sort((a, b) => {
      const matchDiff =
        b.matchedUncoveredSkills.length - a.matchedUncoveredSkills.length
      if (matchDiff !== 0) return matchDiff
      if (b.course.avgRating !== a.course.avgRating) {
        return b.course.avgRating - a.course.avgRating
      }
      return b.course.enrolledCount - a.course.enrolledCount
    })

    return scored.slice(0, 3)
  }, [courses, enrolledCourseIds, uncoveredSkills])

  const handleCopySummary = async () => {
    const roleNames = selectedRoles.map((r) => r.title).join(', ')
    const topTitles = recommendations
      .map(
        (item) =>
          `${item.course.name} (+${item.matchedUncoveredSkills.join(', ')})`,
      )
      .join(', ')
    const summaryText = `Target roles: ${roleNames || 'None'}. Skills left: ${
      uncoveredSkills.join(', ') || 'None'
    }${topTitles ? `. Recommended courses: ${topTitles}` : ''}`

    try {
      await navigator.clipboard.writeText(summaryText)
      setCopiedSummary(true)
      toast.success('Skill gap recommendation summary copied.')
      setTimeout(() => setCopiedSummary(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RiSparklingLine className="size-4 text-primary" />
              Next Course Recommendations
            </CardTitle>
            <CardDescription className="mt-1">
              Courses ranked by how many uncovered skills from your selected
              goal roles they teach.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {alertDismissed ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setAlertDismissed(false)}
              >
                Show Summary Alert
              </Button>
            ) : null}
            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch recommendations layout"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {!alertDismissed ? (
          <Alert
            variant="default"
            onClose={() => setAlertDismissed(true)}
            closeLabel="Close skill recommendation summary"
          >
            <RiSparklingLine />
            <AlertTitle>
              {uncoveredSkills.length > 0
                ? `${uncoveredSkills.length} skills left to cover across ${selectedRoles.length} goal ${selectedRoles.length === 1 ? 'role' : 'roles'}`
                : 'All selected role skills are covered'}
            </AlertTitle>
            <AlertDescription className="flex flex-col gap-2.5">
              <span>
                {uncoveredSkills.length > 0
                  ? `Remaining skills: ${uncoveredSkills.join(', ')}. Click a skill below to filter all courses.`
                  : 'You covered every required skill in your active career roles. Browse electives below.'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <ActionTooltip label="Copy skill gap summary">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={handleCopySummary}
                  >
                    {copiedSummary ? <RiCheckLine /> : <RiFileCopyLine />}
                    {copiedSummary ? 'Copied' : 'Copy'}
                  </Button>
                </ActionTooltip>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => setAlertDismissed(true)}
                >
                  OK
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        ) : null}

        {uncoveredSkills.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-muted-foreground">
              Skills left to cover:
            </span>
            {uncoveredSkills.map((skill) => (
              <ActionTooltip key={skill} label={`Filter all courses by ${skill}`}>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => onQuickFilterSkill(skill)}
                  className="bg-muted/50 hover:border-primary hover:bg-primary/10"
                >
                  {skill}
                </Button>
              </ActionTooltip>
            ))}
          </div>
        ) : null}

        {recommendations.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-dashed p-5 text-xs text-muted-foreground">
            <RiCheckboxCircleLine className="size-4 shrink-0 text-primary" />
            <span>
              {uncoveredSkills.length === 0
                ? 'No remaining skill gaps right now. Browse courses below.'
                : 'You are enrolled in every available course that covers your remaining skill gaps.'}
            </span>
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-3 md:grid-cols-3'
                : 'flex flex-col gap-2.5'
            }
          >
            <AnimatePresence mode="popLayout">
              {recommendations.map(({ course, matchedUncoveredSkills }) => (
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
                    <span className="font-medium text-primary">
                      Covers {matchedUncoveredSkills.length}{' '}
                      {matchedUncoveredSkills.length === 1 ? 'gap' : 'gaps'}
                    </span>
                    <span className="text-muted-foreground">
                      {course.level}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm leading-snug font-semibold">
                      {course.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {course.providerName}
                    </p>
                  </div>

                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {course.description}
                  </p>

                  <p className="text-xs text-foreground">
                    <span className="font-medium text-muted-foreground">
                      Adds:{' '}
                    </span>
                    {matchedUncoveredSkills.join(', ')}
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
                      <RiTimeLine className="size-3.5" />
                      {course.durationDays}d
                    </span>
                    <span className="flex items-center gap-1">
                      <RiUserFollowLine className="size-3.5" />
                      {course.enrolledCount.toLocaleString()}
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
                      <RiBookOpenLine />
                      Details
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      className={viewMode === 'grid' ? 'flex-1' : undefined}
                      onClick={() => onEnroll(course)}
                    >
                      <RiAddLine />
                      Enroll
                    </Button>
                  </div>
                </div>
              </InteractiveCardFrame>
            ))}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
