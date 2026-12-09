import { useRef, useState } from 'react'
import {
  RiAlertLine,
  RiBriefcaseLine,
  RiCalendarLine,
  RiDeleteBinLine,
  RiFilePdf2Line,
  RiFilmLine,
  RiForbidLine,
  RiGraduationCapLine,
  RiMapPinLine,
  RiMessageLine,
  RiPencilLine,
  RiPhoneLine,
  RiStarFill,
  RiUploadCloud2Line,
  RiUserForbidLine,
} from '@remixicon/react'
import { toast } from 'sonner'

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
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { CourseSkillsEditor } from '@/features/provider/courses/CourseSkillsEditor'
import {
  COURSE_LEVEL_OPTIONS,
  formatFileSize,
  validateMp4VideoFile,
  validatePdfFile,
} from '@/features/provider/courses/provider-courses-data'
import {
  QUALIFICATION_LABELS,
  calculateAge,
} from '@/features/student/profile/student-profile-data'
import { getInitials } from '@/lib/utils'
import type { Address } from '@/types/common'
import type {
  CourseDifficulty,
  EnlistedStudentRecord,
  ProviderCourse,
} from '@/types/provider'

function formatAddress(address: Address): string {
  return [
    address.addressLine,
    address.city,
    address.district,
    address.state,
    address.pincode,
  ]
    .filter(Boolean)
    .join(', ')
}

interface EnlistedStudentProfileDialogProps {
  student: EnlistedStudentRecord | null
  courseName: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onRequestKick?: (student: EnlistedStudentRecord) => void
  canKick?: boolean
}

export function EnlistedStudentProfileDialog({
  student,
  courseName,
  open,
  onOpenChange,
  onRequestKick,
  canKick = false,
}: EnlistedStudentProfileDialogProps) {
  if (!student) return null

  const { profile } = student
  const age = calculateAge(profile.dateOfBirth)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <Avatar className="size-10">
              <AvatarFallback>
                {getInitials(profile.name, 'ST')}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <DialogTitle className="flex flex-wrap items-center gap-2">
                <span>{profile.name}</span>
                <Badge
                  variant={
                    student.status === 'KICKED' ? 'destructive' : 'secondary'
                  }
                >
                  {student.status === 'KICKED' ? 'Kicked' : 'Enlisted'}
                </Badge>
              </DialogTitle>
              <DialogDescription>
                Student ID {profile.id} in "{courseName}"
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 text-xs">
          {student.status === 'KICKED' && student.kickReason ? (
            <Alert variant="destructive">
              <RiUserForbidLine />
              <AlertTitle>
                Removed from course on {student.kickedAt ?? 'record'}
              </AlertTitle>
              <AlertDescription>{student.kickReason}</AlertDescription>
            </Alert>
          ) : null}

          <div className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/25 p-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Enrolled Date</span>
              <span className="font-medium text-foreground">
                {student.enrolledAt}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Course Progress</span>
              <div className="flex items-center gap-2">
                <Progress value={student.progressPercent} className="h-1.5" />
                <span className="font-semibold tabular-nums text-foreground">
                  {student.progressPercent}%
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Student Rating</span>
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <RiStarFill className="size-3.5 text-amber-500" />
                {student.rating !== null ? student.rating.toFixed(1) : 'Not rated'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 rounded-lg border p-3">
            <div className="flex items-center gap-1.5 font-semibold text-foreground">
              <RiMessageLine className="size-3.5 text-primary" />
              Course Comment
            </div>
            <p className="leading-relaxed text-muted-foreground">
              {student.comment || 'No comment left yet.'}
            </p>
          </div>

          <Separator />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <RiCalendarLine className="size-3.5" />
                Date of Birth
              </span>
              <span className="font-medium text-foreground">
                {profile.dateOfBirth}
                {age !== null ? ` (${age} years)` : ''}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <RiGraduationCapLine className="size-3.5" />
                Latest Qualification
              </span>
              <span className="font-medium text-foreground">
                {QUALIFICATION_LABELS[profile.lastQualification]}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <RiPhoneLine className="size-3.5" />
                Phone Numbers
              </span>
              <span className="font-medium text-foreground">
                {profile.primaryPhone}
                {profile.secondaryPhone ? ` / ${profile.secondaryPhone}` : ''}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <RiBriefcaseLine className="size-3.5" />
                Employment
              </span>
              <span className="font-medium text-foreground">
                {profile.employmentStatus}
                {profile.currentRole ? `, ${profile.currentRole}` : ''}
                {profile.employer ? ` at ${profile.employer}` : ''}
              </span>
            </div>
          </div>

          {profile.educations.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              <h4 className="font-semibold text-foreground">Education</h4>
              <div className="flex flex-col gap-1.5">
                {profile.educations.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-md border bg-muted/20 px-3 py-2"
                  >
                    <p className="font-medium text-foreground">
                      {entry.fieldOfStudy} ({QUALIFICATION_LABELS[entry.qualification]})
                    </p>
                    <p className="text-muted-foreground">
                      {entry.institution} ({entry.startYear} to {entry.endYear})
                      {entry.gradeOrPercentage
                        ? `, Score: ${entry.gradeOrPercentage}`
                        : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/20 p-3">
            <div className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-1 font-medium text-foreground">
                <RiMapPinLine className="size-3.5 text-primary" />
                Present Address
              </span>
              <p className="text-muted-foreground">
                {formatAddress(profile.presentAddress)}
              </p>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-medium text-foreground">
                Permanent Address
              </span>
              <p className="text-muted-foreground">
                {profile.sameAsPresentAddress
                  ? 'Same as present address'
                  : formatAddress(profile.permanentAddress)}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          {canKick && student.status === 'ENLISTED' && onRequestKick ? (
            <Button
              type="button"
              variant="outline"
              className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive sm:mr-auto"
              onClick={() => {
                onOpenChange(false)
                onRequestKick(student)
              }}
            >
              <RiUserForbidLine />
              Kick Student
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface KickStudentDialogProps {
  student: EnlistedStudentRecord | null
  courseName: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirmKick: (studentId: string, reason: string) => void
}

function KickStudentDialogForm({
  student,
  courseName,
  onClose,
  onConfirmKick,
}: {
  student: EnlistedStudentRecord
  courseName: string
  onClose: () => void
  onConfirmKick: (studentId: string, reason: string) => void
}) {
  const [reason, setReason] = useState('')
  const trimmedReason = reason.trim()
  const isReasonValid = trimmedReason.length > 0

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!isReasonValid) return
    onConfirmKick(student.id, trimmedReason)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <RiUserForbidLine className="size-4 text-destructive" />
          Give Reason to Kick Student
        </DialogTitle>
        <DialogDescription>
          Enter why you are removing {student.profile.name} ({student.profile.id}
          ) from "{courseName}".
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="kick-student-reason">Reason</Label>
        <Textarea
          id="kick-student-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Explain the policy breach, repeated absence, or misconduct..."
          rows={4}
          autoFocus
        />
        <p className="text-xs text-muted-foreground">
          {isReasonValid
            ? 'Reason entered. The Kick button is now enabled.'
            : 'Enter a reason above to enable the Kick button.'}
        </p>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="destructive" disabled={!isReasonValid}>
          <RiUserForbidLine />
          Kick
        </Button>
      </DialogFooter>
    </form>
  )
}

export function KickStudentDialog({
  student,
  courseName,
  open,
  onOpenChange,
  onConfirmKick,
}: KickStudentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {student ? (
          <KickStudentDialogForm
            key={student.id}
            student={student}
            courseName={courseName}
            onClose={() => onOpenChange(false)}
            onConfirmKick={onConfirmKick}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

interface DiscontinueCourseDialogProps {
  course: ProviderCourse | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirmDiscontinue: (courseId: string) => void
}

export function DiscontinueCourseDialog({
  course,
  open,
  onOpenChange,
  onConfirmDiscontinue,
}: DiscontinueCourseDialogProps) {
  if (!course) return null

  const enlistedCount = course.students.filter(
    (s) => s.status === 'ENLISTED',
  ).length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <RiForbidLine className="size-4" />
            Discontinue "{course.name}"?
          </DialogTitle>
          <DialogDescription>
            Marking this course as Discontinued stops new student enrollments
            while preserving existing student records, comments, certificates,
            videos, and PDF study materials.
          </DialogDescription>
        </DialogHeader>

        <Alert>
          <RiAlertLine />
          <AlertTitle>Impact summary</AlertTitle>
          <AlertDescription>
            {enlistedCount} currently enlisted{' '}
            {enlistedCount === 1 ? 'student keeps' : 'students keep'} access to
            existing records and earned certificates.
          </AlertDescription>
        </Alert>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Keep Available
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              onConfirmDiscontinue(course.id)
              onOpenChange(false)
            }}
          >
            <RiForbidLine />
            Discontinue Course
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface DeleteCourseDialogProps {
  course: ProviderCourse | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirmDelete: (courseId: string) => void
}

export function DeleteCourseDialog({
  course,
  open,
  onOpenChange,
  onConfirmDelete,
}: DeleteCourseDialogProps) {
  if (!course) return null

  const enlistedCount = course.students.filter(
    (s) => s.status === 'ENLISTED',
  ).length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <RiDeleteBinLine className="size-4" />
            Delete "{course.name}"?
          </DialogTitle>
          <DialogDescription>
            Removing this course deletes it from your active catalog. Use
            Discontinue instead if you want to retain learner history while
            stopping new enrollments.
          </DialogDescription>
        </DialogHeader>

        {enlistedCount > 0 ? (
          <Alert variant="destructive">
            <RiAlertLine />
            <AlertTitle>
              {enlistedCount} active{' '}
              {enlistedCount === 1 ? 'student is' : 'students are'} enlisted
            </AlertTitle>
            <AlertDescription>
              Deleting will remove this course listing from your catalog view.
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
              onConfirmDelete(course.id)
              onOpenChange(false)
            }}
          >
            <RiDeleteBinLine />
            Delete Course
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export interface CourseInfoPatch {
  name: string
  description: string
  level: CourseDifficulty
  durationDays: number
  skills: string[]
}

interface EditCourseInfoDialogProps {
  course: ProviderCourse | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (courseId: string, patch: CourseInfoPatch) => void
}

function EditCourseInfoDialogForm({
  course,
  onClose,
  onSave,
}: {
  course: ProviderCourse
  onClose: () => void
  onSave: (courseId: string, patch: CourseInfoPatch) => void
}) {
  const [name, setName] = useState(course.name)
  const [description, setDescription] = useState(course.description)
  const [level, setLevel] = useState<CourseDifficulty>(course.level)
  const [durationDays, setDurationDays] = useState(String(course.durationDays))
  const [skills, setSkills] = useState<string[]>(course.skills)
  const [errors, setErrors] = useState<
    Partial<Record<'name' | 'description' | 'durationDays' | 'skills', string>>
  >({})

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors: Partial<
      Record<'name' | 'description' | 'durationDays' | 'skills', string>
    > = {}

    if (name.trim().length < 3) {
      nextErrors.name = 'Course name must contain at least 3 characters.'
    }
    if (description.trim().length < 15) {
      nextErrors.description =
        'Provide a clear description of at least 15 characters.'
    }
    const parsedDuration = Number(durationDays)
    if (
      !Number.isInteger(parsedDuration) ||
      parsedDuration < 1 ||
      parsedDuration > 365
    ) {
      nextErrors.durationDays = 'Duration must be between 1 and 365 days.'
    }
    if (skills.length === 0) {
      nextErrors.skills = 'Include at least one skill covered by this course.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSave(course.id, {
      name: name.trim(),
      description: description.trim(),
      level,
      durationDays: parsedDuration,
      skills,
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <RiPencilLine className="size-4 text-primary" />
          Edit Course Details
        </DialogTitle>
        <DialogDescription>
          Update course name, level, duration, description, and covered skills.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-3.5">
        <Field data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="edit-course-name">Course Name</FieldLabel>
          <Input
            id="edit-course-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setErrors((prev) => ({ ...prev, name: undefined }))
            }}
          />
          {errors.name ? <FieldError>{errors.name}</FieldError> : null}
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="edit-course-level">Level</FieldLabel>
            <Select
              value={level}
              onValueChange={(value) => {
                if (value) setLevel(value as CourseDifficulty)
              }}
            >
              <SelectTrigger id="edit-course-level" className="w-full">
                <SelectValue>
                  {(value: string | null) => value ?? course.level}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Course Level</SelectLabel>
                  {COURSE_LEVEL_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field data-invalid={Boolean(errors.durationDays)}>
            <FieldLabel htmlFor="edit-course-duration">
              Duration (in days)
            </FieldLabel>
            <Input
              id="edit-course-duration"
              type="number"
              min={1}
              max={365}
              value={durationDays}
              onChange={(event) => {
                setDurationDays(event.target.value)
                setErrors((prev) => ({ ...prev, durationDays: undefined }))
              }}
            />
            {errors.durationDays ? (
              <FieldError>{errors.durationDays}</FieldError>
            ) : null}
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.description)}>
          <FieldLabel htmlFor="edit-course-description">Description</FieldLabel>
          <Textarea
            id="edit-course-description"
            rows={3}
            value={description}
            onChange={(event) => {
              setDescription(event.target.value)
              setErrors((prev) => ({ ...prev, description: undefined }))
            }}
          />
          {errors.description ? (
            <FieldError>{errors.description}</FieldError>
          ) : null}
        </Field>

        <CourseSkillsEditor
          idPrefix="edit-course"
          skills={skills}
          error={errors.skills}
          onChange={(nextSkills) => {
            setSkills(nextSkills)
            if (nextSkills.length > 0) {
              setErrors((prev) => ({ ...prev, skills: undefined }))
            }
          }}
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save Changes</Button>
      </DialogFooter>
    </form>
  )
}

export function EditCourseInfoDialog({
  course,
  open,
  onOpenChange,
  onSave,
}: EditCourseInfoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        {course ? (
          <EditCourseInfoDialogForm
            key={course.id}
            course={course}
            onClose={() => onOpenChange(false)}
            onSave={onSave}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export type EditableAssetKind = 'material' | 'video'

export interface EditableAssetValue {
  id: string
  title: string
  fileName: string
  fileUrl: string
  sizeBytes: number
}

interface EditCourseAssetDialogProps {
  kind: EditableAssetKind
  asset: EditableAssetValue | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (updated: EditableAssetValue) => void
}

function EditCourseAssetDialogForm({
  kind,
  asset,
  onClose,
  onSave,
}: {
  kind: EditableAssetKind
  asset: EditableAssetValue
  onClose: () => void
  onSave: (updated: EditableAssetValue) => void
}) {
  const [title, setTitle] = useState(asset.title)
  const [fileName, setFileName] = useState(asset.fileName)
  const [fileUrl, setFileUrl] = useState(asset.fileUrl)
  const [sizeBytes, setSizeBytes] = useState(asset.sizeBytes)
  const [titleError, setTitleError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isPdf = kind === 'material'

  const handleFileChange = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    if (!file) return

    const error = isPdf ? validatePdfFile(file) : validateMp4VideoFile(file)
    if (error) {
      toast.error(error)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setFileName(file.name)
    setFileUrl(URL.createObjectURL(file))
    setSizeBytes(file.size)
    toast.success(`Selected replacement file "${file.name}".`)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim()) {
      setTitleError(
        `Enter a ${isPdf ? 'study material' : 'lesson video'} title.`,
      )
      return
    }

    onSave({
      id: asset.id,
      title: title.trim(),
      fileName,
      fileUrl,
      sizeBytes,
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          {isPdf ? (
            <RiFilePdf2Line className="size-4 text-primary" />
          ) : (
            <RiFilmLine className="size-4 text-primary" />
          )}
          {isPdf ? 'Update Study Material PDF' : 'Update Lesson Video'}
        </DialogTitle>
        <DialogDescription>
          Edit the display title or upload a replacement{' '}
          {isPdf ? 'PDF (up to 10 MB)' : 'MP4 video (under 200 MB)'}.
        </DialogDescription>
      </DialogHeader>

      <Field data-invalid={Boolean(titleError)}>
        <FieldLabel htmlFor="edit-asset-title">Title</FieldLabel>
        <Input
          id="edit-asset-title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            setTitleError(null)
          }}
        />
        {titleError ? <FieldError>{titleError}</FieldError> : null}
      </Field>

      <div className="flex flex-col gap-2">
        <Label>Attached File</Label>
        <input
          ref={fileInputRef}
          type="file"
          accept={isPdf ? '.pdf,application/pdf' : '.mp4,video/mp4'}
          className="hidden"
          onChange={(event) => handleFileChange(event.target.files)}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/25 p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-foreground">
              {fileName}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatFileSize(sizeBytes)}
            </p>
          </div>
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <RiUploadCloud2Line />
            Replace {isPdf ? 'PDF' : 'MP4'}
          </Button>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save Changes</Button>
      </DialogFooter>
    </form>
  )
}

export function EditCourseAssetDialog({
  kind,
  asset,
  open,
  onOpenChange,
  onSave,
}: EditCourseAssetDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {asset ? (
          <EditCourseAssetDialogForm
            key={`${kind}-${asset.id}`}
            kind={kind}
            asset={asset}
            onClose={() => onOpenChange(false)}
            onSave={onSave}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
