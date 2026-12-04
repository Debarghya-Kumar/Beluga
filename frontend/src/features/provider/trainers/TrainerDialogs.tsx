import {
  RiAlertLine,
  RiBookOpenLine,
  RiDeleteBinLine,
  RiGraduationCapLine,
  RiMapPinLine,
  RiPencilLine,
  RiPhoneLine,
  RiStarFill,
} from '@remixicon/react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { COURSE_STATUS_LABELS } from '@/features/provider/courses/provider-courses-data'
import { formatTrainerAddress } from '@/features/provider/trainers/provider-trainers-data'
import { getInitials } from '@/lib/utils'
import type { ProviderCourse, Trainer } from '@/types/provider'

interface TrainerDetailDialogProps {
  trainer: Trainer | null
  courses: ProviderCourse[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (trainerId: string) => void
  onRequestDelete: (trainer: Trainer) => void
}

export function TrainerDetailDialog({
  trainer,
  courses,
  open,
  onOpenChange,
  onEdit,
  onRequestDelete,
}: TrainerDetailDialogProps) {
  if (!trainer) return null

  const assignedCourses = courses.filter((course) =>
    trainer.courseIds.includes(course.id),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 pr-6">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar className="size-10 shrink-0">
                <AvatarFallback>
                  {getInitials(trainer.name, 'TR')}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <DialogTitle className="flex flex-wrap items-center gap-2">
                  <span>{trainer.name}</span>
                  <Badge variant="outline" className="font-mono text-xs">
                    {trainer.id}
                  </Badge>
                </DialogTitle>
                <DialogDescription className="mt-1 flex items-center gap-1.5">
                  <RiGraduationCapLine className="size-3.5 shrink-0 text-primary" />
                  <span>{trainer.qualifications}</span>
                </DialogDescription>
              </div>
            </div>

            <div className="inline-flex shrink-0 items-center gap-1 rounded-md border bg-muted/40 px-2.5 py-1 text-xs font-semibold tabular-nums">
              <RiStarFill className="size-3.5 text-amber-500" />
              <span>
                {trainer.avgRating > 0
                  ? `${trainer.avgRating.toFixed(1)}`
                  : 'New'}
              </span>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 text-xs">
          <div className="flex flex-col gap-2">
            <h4 className="flex items-center gap-1.5 font-semibold text-foreground">
              <RiBookOpenLine className="size-3.5 text-primary" />
              Courses Teaching In ({assignedCourses.length})
            </h4>
            {assignedCourses.length === 0 ? (
              <p className="rounded-lg border border-dashed p-3 text-muted-foreground">
                Not currently assigned to any courses. Click Edit Trainer to
                assign courses.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {assignedCourses.map((course) => (
                  <div
                    key={course.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/20 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-foreground">
                        {course.name}
                      </p>
                      <p className="text-muted-foreground">
                        {course.level}, {course.durationDays} days
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          course.status === 'DISCONTINUED'
                            ? 'destructive'
                            : 'secondary'
                        }
                      >
                        {COURSE_STATUS_LABELS[course.status]}
                      </Badge>
                      <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-foreground">
                        <RiStarFill className="size-3 text-amber-500" />
                        {course.avgRating > 0
                          ? course.avgRating.toFixed(1)
                          : 'New'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <RiPhoneLine className="size-3.5" />
                Primary Phone
              </span>
              <span className="font-medium text-foreground">
                {trainer.primaryPhone}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <RiPhoneLine className="size-3.5" />
                Secondary Phone
              </span>
              <span className="font-medium text-foreground">
                {trainer.secondaryPhone ?? 'Not provided'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1 rounded-lg border bg-muted/20 p-3">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <RiMapPinLine className="size-3.5 text-primary" />
              Address
            </span>
            <p className="leading-relaxed text-muted-foreground">
              {formatTrainerAddress(trainer.address)}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive sm:mr-auto"
            onClick={() => {
              onOpenChange(false)
              onRequestDelete(trainer)
            }}
          >
            <RiDeleteBinLine />
            Delete Trainer
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            type="button"
            onClick={() => {
              onOpenChange(false)
              onEdit(trainer.id)
            }}
          >
            <RiPencilLine />
            Edit Trainer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface DeleteTrainerDialogProps {
  trainer: Trainer | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirmDelete: (trainerId: string) => void
}

export function DeleteTrainerDialog({
  trainer,
  open,
  onOpenChange,
  onConfirmDelete,
}: DeleteTrainerDialogProps) {
  if (!trainer) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <RiDeleteBinLine className="size-4" />
            Delete trainer "{trainer.name}"?
          </DialogTitle>
          <DialogDescription>
            Removing trainer {trainer.id} removes them from your provider roster
            and unassigns them from active courses. Existing courses and student
            records stay intact.
          </DialogDescription>
        </DialogHeader>

        {trainer.courseIds.length > 0 ? (
          <Alert>
            <RiAlertLine />
            <AlertTitle>
              Assigned to {trainer.courseIds.length}{' '}
              {trainer.courseIds.length === 1 ? 'course' : 'courses'}
            </AlertTitle>
            <AlertDescription>
              You can reassign another instructor to those courses afterward.
            </AlertDescription>
          </Alert>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              onConfirmDelete(trainer.id)
              onOpenChange(false)
            }}
          >
            <RiDeleteBinLine />
            Delete Trainer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
