import {
  RiAddLine,
  RiBookOpenLine,
  RiBuildingLine,
  RiCheckboxCircleLine,
  RiPlayCircleLine,
  RiStarFill,
  RiTimeLine,
  RiUserFollowLine,
} from '@remixicon/react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { CatalogCourse } from '@/features/student/courses/student-courses-data'

interface CourseDetailDialogProps {
  course: CatalogCourse | null
  open: boolean
  isEnrolled: boolean
  uncoveredSkillKeys: Set<string>
  onOpenChange: (open: boolean) => void
  onEnroll: (course: CatalogCourse) => void
}

export function CourseDetailDialog({
  course,
  open,
  isEnrolled,
  uncoveredSkillKeys,
  onOpenChange,
  onEnroll,
}: CourseDetailDialogProps) {
  if (!course) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{course.name}</DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-1.5">
            <RiBuildingLine className="size-3.5" />
            <span>
              {course.providerName}, {course.level}, {course.durationDays} days
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 text-xs">
          <p className="leading-relaxed text-muted-foreground">
            {course.description}
          </p>

          <div className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/30 p-3 sm:grid-cols-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">Rating</span>
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <RiStarFill className="size-3.5 text-amber-500" />
                {course.avgRating.toFixed(1)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">Learners</span>
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <RiUserFollowLine className="size-3.5" />
                {course.enrolledCount.toLocaleString()}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">Videos</span>
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <RiPlayCircleLine className="size-3.5" />
                {course.videosCount} lessons
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-muted-foreground">Materials</span>
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <RiBookOpenLine className="size-3.5" />
                {course.materialsCount} guides
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <h4 className="font-semibold text-foreground">Skills Covered</h4>
            <p className="leading-relaxed text-muted-foreground">
              {course.skills.map((skill, index) => {
                const fillsGap = uncoveredSkillKeys.has(
                  skill.trim().toLowerCase(),
                )
                return (
                  <span
                    key={skill}
                    className={
                      fillsGap ? 'font-medium text-foreground' : undefined
                    }
                  >
                    {index > 0 ? ', ' : ''}
                    {skill}
                    {fillsGap ? ' (needed)' : ''}
                  </span>
                )
              })}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <h4 className="font-semibold text-foreground">
              Syllabus Highlights
            </h4>
            <ul className="flex flex-col gap-1.5 rounded-lg border p-3 text-muted-foreground">
              {course.syllabusHighlights.map((topic) => (
                <li key={topic} className="flex items-start gap-2">
                  <RiTimeLine className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          {isEnrolled ? (
            <Button type="button" variant="secondary" disabled>
              <RiCheckboxCircleLine />
              Already Enrolled
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => {
                onEnroll(course)
                onOpenChange(false)
              }}
            >
              <RiAddLine />
              Enroll in Course
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
