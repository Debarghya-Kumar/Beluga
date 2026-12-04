import { useRef, useState } from 'react'
import {
  RiArrowDownLine,
  RiArrowLeftLine,
  RiArrowUpLine,
  RiAwardLine,
  RiDeleteBinLine,
  RiExternalLinkLine,
  RiFilePdf2Line,
  RiFilmLine,
  RiForbidLine,
  RiMessageLine,
  RiPencilLine,
  RiStarFill,
  RiTimeLine,
  RiUploadCloud2Line,
  RiUserForbidLine,
  RiUserFollowLine,
  RiUserLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DeleteCourseDialog,
  DiscontinueCourseDialog,
  EditCourseAssetDialog,
  EditCourseInfoDialog,
  EnlistedStudentProfileDialog,
  KickStudentDialog,
  type CourseInfoPatch,
} from '@/features/provider/courses/ProviderCourseDialogs'
import {
  COURSE_STATUS_LABELS,
  formatFileSize,
  reorderVideos,
  stripFileExtension,
  validateMp4VideoFile,
  validatePdfFile,
} from '@/features/provider/courses/provider-courses-data'
import { getInitials } from '@/lib/utils'
import type {
  CourseMaterial,
  CourseVideo,
  EnlistedStudentRecord,
  ProviderCourse,
} from '@/types/provider'

type StudentRosterFilter = 'ALL' | 'ENLISTED' | 'KICKED'

interface CertificateFilePayload {
  fileName: string
  fileUrl: string
  sizeBytes: number
}

interface ProviderCourseDetailViewProps {
  course: ProviderCourse
  onBack: () => void
  onUpdateCourseInfo: (courseId: string, patch: CourseInfoPatch) => void
  onDeleteCourse: (courseId: string) => void
  onUpdateCertificatePdf: (
    courseId: string,
    payload: CertificateFilePayload,
  ) => void
  onDeleteCertificatePdf: (courseId: string) => void
  onDiscontinueCourse: (courseId: string) => void
  onKickStudent: (courseId: string, studentId: string, reason: string) => void
  onReorderVideos: (courseId: string, videos: CourseVideo[]) => void
  onAddVideos: (courseId: string, videos: CourseVideo[]) => void
  onUpdateVideo: (courseId: string, updated: CourseVideo) => void
  onRemoveVideo: (courseId: string, videoId: string) => void
  onAddMaterials: (courseId: string, materials: CourseMaterial[]) => void
  onUpdateMaterial: (courseId: string, updated: CourseMaterial) => void
  onRemoveMaterial: (courseId: string, materialId: string) => void
}

function handleOpenAssetUrl(url: string | null, label: string) {
  if (!url || url.startsWith('#')) {
    toast.info(
      `Sample asset "${label}" is ready in this preview workspace. Upload a real file to open it in a new tab.`,
    )
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}

export function ProviderCourseDetailView({
  course,
  onBack,
  onUpdateCourseInfo,
  onDeleteCourse,
  onUpdateCertificatePdf,
  onDeleteCertificatePdf,
  onDiscontinueCourse,
  onKickStudent,
  onReorderVideos,
  onAddVideos,
  onUpdateVideo,
  onRemoveVideo,
  onAddMaterials,
  onUpdateMaterial,
  onRemoveMaterial,
}: ProviderCourseDetailViewProps) {
  const [studentFilter, setStudentRosterFilter] =
    useState<StudentRosterFilter>('ALL')
  const [profileTarget, setProfileTarget] =
    useState<EnlistedStudentRecord | null>(null)
  const [kickTarget, setKickTarget] = useState<EnlistedStudentRecord | null>(null)
  const [discontinueOpen, setDiscontinueOpen] = useState(false)
  const [deleteCourseOpen, setDeleteCourseOpen] = useState(false)
  const [editInfoOpen, setEditInfoOpen] = useState(false)
  const [editingMaterial, setEditingMaterial] =
    useState<CourseMaterial | null>(null)
  const [editingVideo, setEditingVideo] = useState<CourseVideo | null>(null)

  const certificateInputRef = useRef<HTMLInputElement>(null)
  const materialInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  const isDiscontinued = course.status !== 'AVAILABLE'
  const sortedVideos = [...course.videos].sort(
    (a, b) => a.orderIndex - b.orderIndex,
  )

  const enlistedStudents = course.students.filter(
    (student) => student.status === 'ENLISTED',
  )
  const kickedStudents = course.students.filter(
    (student) => student.status === 'KICKED',
  )

  const visibleStudents = course.students
    .filter((student) => {
      if (studentFilter === 'ENLISTED') return student.status === 'ENLISTED'
      if (studentFilter === 'KICKED') return student.status === 'KICKED'
      return true
    })
    .sort((a, b) => {
      if (a.status === b.status) return 0
      return a.status === 'ENLISTED' ? -1 : 1
    })

  const handleMaterialFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const validMaterials: CourseMaterial[] = []

    for (const file of Array.from(files)) {
      const error = validatePdfFile(file)
      if (error) {
        toast.error(error)
        continue
      }
      validMaterials.push({
        id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: stripFileExtension(file.name) || file.name,
        fileName: file.name,
        fileUrl: URL.createObjectURL(file),
        sizeBytes: file.size,
      })
    }

    if (validMaterials.length > 0) {
      onAddMaterials(course.id, validMaterials)
      toast.success(
        `Added ${validMaterials.length} PDF study ${validMaterials.length === 1 ? 'material' : 'materials'}.`,
      )
    }
    if (materialInputRef.current) {
      materialInputRef.current.value = ''
    }
  }

  const handleVideoFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const validVideos: CourseVideo[] = []
    let nextOrder = sortedVideos.length + 1

    for (const file of Array.from(files)) {
      const error = validateMp4VideoFile(file)
      if (error) {
        toast.error(error)
        continue
      }
      validVideos.push({
        id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: stripFileExtension(file.name) || file.name,
        orderIndex: nextOrder,
        fileName: file.name,
        videoUrl: URL.createObjectURL(file),
        sizeBytes: file.size,
      })
      nextOrder += 1
    }

    if (validVideos.length > 0) {
      onAddVideos(course.id, validVideos)
      toast.success(
        `Uploaded ${validVideos.length} MP4 ${validVideos.length === 1 ? 'video' : 'videos'} in order.`,
      )
    }
    if (videoInputRef.current) {
      videoInputRef.current.value = ''
    }
  }

  const handleCertificateFile = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    if (!file) return

    const error = validatePdfFile(file)
    if (error) {
      toast.error(error)
      if (certificateInputRef.current) {
        certificateInputRef.current.value = ''
      }
      return
    }

    onUpdateCertificatePdf(course.id, {
      fileName: file.name,
      fileUrl: URL.createObjectURL(file),
      sizeBytes: file.size,
    })
    toast.success(`Updated certificate PDF to "${file.name}".`)
    if (certificateInputRef.current) {
      certificateInputRef.current.value = ''
    }
  }

  const handleMoveVideo = (index: number, direction: -1 | 1) => {
    const nextOrder = reorderVideos(sortedVideos, index, index + direction)
    onReorderVideos(course.id, nextOrder)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onBack}>
          <RiArrowLeftLine />
          Back to All Courses
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {!isDiscontinued ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditInfoOpen(true)}
              >
                <RiPencilLine />
                Edit Course
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => setDiscontinueOpen(true)}
              >
                <RiForbidLine />
                Discontinue Course
              </Button>
            </>
          ) : (
            <Badge variant="destructive">
              {COURSE_STATUS_LABELS[course.status]}
            </Badge>
          )}
          <ActionTooltip label="Delete this course from catalog">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setDeleteCourseOpen(true)}
            >
              <RiDeleteBinLine />
              Delete Course
            </Button>
          </ActionTooltip>
        </div>
      </div>

      {isDiscontinued ? (
        <Alert variant="destructive">
          <RiForbidLine />
          <AlertTitle>This course is discontinued</AlertTitle>
          <AlertDescription>
            New student enrollments and new uploads are locked. Existing
            students, comments, certificates, study materials, and videos stay
            available for audit and records.
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{course.level}</Badge>
                <Badge variant={isDiscontinued ? 'destructive' : 'secondary'}>
                  {COURSE_STATUS_LABELS[course.status]}
                </Badge>
              </div>
              <CardTitle className="mt-2 text-lg sm:text-xl">
                {course.name}
              </CardTitle>
              <CardDescription className="mt-1.5 leading-relaxed">
                {course.description}
              </CardDescription>
            </div>

            <div className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border bg-muted/35 px-3 py-1.5 text-sm font-semibold tabular-nums">
              <RiStarFill className="size-4 text-amber-500" />
              <span>
                {course.avgRating > 0
                  ? `${course.avgRating.toFixed(1)} avg rating`
                  : 'Not yet rated'}
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/20 p-3.5 text-xs sm:grid-cols-4">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Duration</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <RiTimeLine className="size-3.5 text-primary" />
                {course.durationDays} days
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Level</span>
              <span className="font-semibold text-foreground">
                {course.level}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Availability</span>
              <span className="font-semibold text-foreground">
                {COURSE_STATUS_LABELS[course.status]}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Enlisted Students</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <RiUserFollowLine className="size-3.5 text-primary" />
                {enlistedStudents.length} active
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Skills Covered ({course.skills.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {course.skills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Certificate Provided
            </h3>
            <input
              ref={certificateInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(event) => handleCertificateFile(event.target.files)}
            />
            {course.certificateFileName ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/20 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-background text-primary">
                    <RiAwardLine className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {course.certificateFileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      PDF template
                      {course.certificateSizeBytes
                        ? ` (${formatFileSize(course.certificateSizeBytes)})`
                        : ''}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() =>
                      handleOpenAssetUrl(
                        course.certificatePdfUrl,
                        course.certificateFileName ?? 'Certificate PDF',
                      )
                    }
                  >
                    <RiExternalLinkLine />
                    Preview PDF
                  </Button>
                  {!isDiscontinued ? (
                    <>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => certificateInputRef.current?.click()}
                      >
                        <RiUploadCloud2Line />
                        Update PDF
                      </Button>
                      <ActionTooltip label="Delete certificate PDF">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => onDeleteCertificatePdf(course.id)}
                        >
                          <RiDeleteBinLine />
                          Delete PDF
                        </Button>
                      </ActionTooltip>
                    </>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed p-3">
                <p className="text-xs text-muted-foreground">
                  No certificate PDF attached.
                </p>
                {!isDiscontinued ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => certificateInputRef.current?.click()}
                  >
                    <RiUploadCloud2Line />
                    Upload Certificate PDF
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <RiFilmLine className="size-4 text-primary" />
              Ordered Videos ({sortedVideos.length})
            </CardTitle>
            <CardDescription>
              MP4 lessons played in sequence. Each video must be under 200 MB.
            </CardDescription>
            {!isDiscontinued ? (
              <CardAction>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept=".mp4,video/mp4"
                  multiple
                  className="hidden"
                  onChange={(event) => handleVideoFiles(event.target.files)}
                />
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => videoInputRef.current?.click()}
                >
                  <RiUploadCloud2Line />
                  Add MP4
                </Button>
              </CardAction>
            ) : null}
          </CardHeader>

          <CardContent>
            {sortedVideos.length === 0 ? (
              <p className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                No videos uploaded yet. Videos are optional for this course.
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {sortedVideos.map((video, index) => (
                  <div
                    key={video.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold tabular-nums">
                        {video.orderIndex}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-foreground sm:text-sm">
                          {video.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {video.fileName} ({formatFileSize(video.sizeBytes)}
                          {video.durationLabel ? `, ${video.durationLabel}` : ''}
                          )
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {!isDiscontinued ? (
                        <>
                          <ActionTooltip label="Move video earlier">
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="outline"
                              disabled={index === 0}
                              aria-label={`Move ${video.title} up`}
                              onClick={() => handleMoveVideo(index, -1)}
                            >
                              <RiArrowUpLine />
                            </Button>
                          </ActionTooltip>
                          <ActionTooltip label="Move video later">
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="outline"
                              disabled={index === sortedVideos.length - 1}
                              aria-label={`Move ${video.title} down`}
                              onClick={() => handleMoveVideo(index, 1)}
                            >
                              <RiArrowDownLine />
                            </Button>
                          </ActionTooltip>
                          <ActionTooltip label="Edit video">
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="outline"
                              aria-label={`Edit ${video.title}`}
                              onClick={() => setEditingVideo(video)}
                            >
                              <RiPencilLine />
                            </Button>
                          </ActionTooltip>
                          <ActionTooltip label="Delete video">
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="outline"
                              className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              aria-label={`Delete ${video.title}`}
                              onClick={() => onRemoveVideo(course.id, video.id)}
                            >
                              <RiDeleteBinLine />
                            </Button>
                          </ActionTooltip>
                        </>
                      ) : null}
                      <ActionTooltip label="Preview video">
                        <Button
                          type="button"
                          size="xs"
                          variant="ghost"
                          onClick={() =>
                            handleOpenAssetUrl(video.videoUrl, video.fileName)
                          }
                        >
                          <RiExternalLinkLine />
                        </Button>
                      </ActionTooltip>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <RiFilePdf2Line className="size-4 text-primary" />
              Study Materials ({course.materials.length})
            </CardTitle>
            <CardDescription>
              Course handouts and workbooks uploaded in PDF format.
            </CardDescription>
            {!isDiscontinued ? (
              <CardAction>
                <input
                  ref={materialInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  multiple
                  className="hidden"
                  onChange={(event) => handleMaterialFiles(event.target.files)}
                />
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => materialInputRef.current?.click()}
                >
                  <RiUploadCloud2Line />
                  Add PDF
                </Button>
              </CardAction>
            ) : null}
          </CardHeader>

          <CardContent>
            {course.materials.length === 0 ? (
              <p className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                No study material PDFs attached yet.
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {course.materials.map((material) => (
                  <div
                    key={material.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-primary">
                        <RiFilePdf2Line className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-foreground sm:text-sm">
                          {material.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {material.fileName} ({formatFileSize(material.sizeBytes)})
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {!isDiscontinued ? (
                        <>
                          <ActionTooltip label="Edit PDF title or replace file">
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="outline"
                              aria-label={`Edit ${material.title}`}
                              onClick={() => setEditingMaterial(material)}
                            >
                              <RiPencilLine />
                            </Button>
                          </ActionTooltip>
                          <ActionTooltip label="Delete PDF material">
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="outline"
                              className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              aria-label={`Delete ${material.title}`}
                              onClick={() =>
                                onRemoveMaterial(course.id, material.id)
                              }
                            >
                              <RiDeleteBinLine />
                            </Button>
                          </ActionTooltip>
                        </>
                      ) : null}
                      <ActionTooltip label="Open PDF">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() =>
                            handleOpenAssetUrl(
                              material.fileUrl,
                              material.fileName,
                            )
                          }
                        >
                          <RiExternalLinkLine />
                          Open
                        </Button>
                      </ActionTooltip>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <RiUserFollowLine className="size-4 text-primary" />
                Enlisted Students ({enlistedStudents.length})
              </CardTitle>
              <CardDescription>
                Click any student to view their full profile, read their comment
                beside them, or click Kick to log a removal reason.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: `All (${course.students.length})` },
                  {
                    id: 'ENLISTED',
                    label: `Enlisted (${enlistedStudents.length})`,
                  },
                  { id: 'KICKED', label: `Kicked (${kickedStudents.length})` },
                ] as const
              ).map((filterOption) => (
                <Button
                  key={filterOption.id}
                  type="button"
                  size="xs"
                  variant={
                    studentFilter === filterOption.id ? 'default' : 'outline'
                  }
                  onClick={() => setStudentRosterFilter(filterOption.id)}
                >
                  {filterOption.label}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {visibleStudents.length === 0 ? (
            <p className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
              No students in this filter view.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {visibleStudents.map((student) => {
                const isKicked = student.status === 'KICKED'

                return (
                  <div
                    key={student.id}
                    className="flex flex-col gap-3 rounded-lg border p-3.5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3 lg:w-64 lg:shrink-0">
                      <Avatar className="size-9 shrink-0">
                        <AvatarFallback>
                          {getInitials(student.profile.name, 'ST')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            type="button"
                            variant="link"
                            onClick={() => setProfileTarget(student)}
                            className="h-auto min-w-0 justify-start p-0 text-left text-sm font-semibold text-foreground hover:text-primary"
                          >
                            <span className="truncate">
                              {student.profile.name}
                            </span>
                          </Button>
                          <Badge
                            variant={isKicked ? 'destructive' : 'secondary'}
                            className="text-[11px]"
                          >
                            {isKicked ? 'Kicked' : 'Enlisted'}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {student.profile.id}, {student.progressPercent}% done
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Enrolled {student.enrolledAt}
                        </p>
                      </div>
                    </div>

                    <div className="min-w-0 flex-1 rounded-md border bg-muted/20 px-3 py-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                          <RiMessageLine className="size-3.5 text-primary" />
                          Student Comment
                        </span>
                        {student.rating !== null ? (
                          <span className="inline-flex items-center gap-1 font-medium text-foreground">
                            <RiStarFill className="size-3 text-amber-500" />
                            {student.rating.toFixed(1)}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 leading-relaxed text-muted-foreground">
                        {student.comment || 'No comment left yet.'}
                      </p>
                      {isKicked && student.kickReason ? (
                        <p className="mt-1.5 font-medium text-destructive">
                          Kick reason ({student.kickedAt ?? 'logged'}):{' '}
                          {student.kickReason}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => setProfileTarget(student)}
                      >
                        <RiUserLine />
                        Student Profile
                      </Button>

                      {!isKicked ? (
                        <ActionTooltip label="Give a reason to kick this student">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setKickTarget(student)}
                          >
                            <RiUserForbidLine />
                            Kick
                          </Button>
                        </ActionTooltip>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <EnlistedStudentProfileDialog
        student={profileTarget}
        courseName={course.name}
        open={profileTarget !== null}
        canKick={profileTarget?.status === 'ENLISTED'}
        onOpenChange={(open) => {
          if (!open) setProfileTarget(null)
        }}
        onRequestKick={(student) => setKickTarget(student)}
      />

      <KickStudentDialog
        student={kickTarget}
        courseName={course.name}
        open={kickTarget !== null}
        onOpenChange={(open) => {
          if (!open) setKickTarget(null)
        }}
        onConfirmKick={(studentId, reason) =>
          onKickStudent(course.id, studentId, reason)
        }
      />

      <DiscontinueCourseDialog
        course={course}
        open={discontinueOpen}
        onOpenChange={setDiscontinueOpen}
        onConfirmDiscontinue={onDiscontinueCourse}
      />

      <DeleteCourseDialog
        course={course}
        open={deleteCourseOpen}
        onOpenChange={setDeleteCourseOpen}
        onConfirmDelete={onDeleteCourse}
      />

      <EditCourseInfoDialog
        course={editInfoOpen ? course : null}
        open={editInfoOpen}
        onOpenChange={setEditInfoOpen}
        onSave={onUpdateCourseInfo}
      />

      <EditCourseAssetDialog
        kind="material"
        asset={
          editingMaterial
            ? {
                id: editingMaterial.id,
                title: editingMaterial.title,
                fileName: editingMaterial.fileName,
                fileUrl: editingMaterial.fileUrl,
                sizeBytes: editingMaterial.sizeBytes,
              }
            : null
        }
        open={editingMaterial !== null}
        onOpenChange={(open) => {
          if (!open) setEditingMaterial(null)
        }}
        onSave={(updated) => {
          onUpdateMaterial(course.id, {
            id: updated.id,
            title: updated.title,
            fileName: updated.fileName,
            fileUrl: updated.fileUrl,
            sizeBytes: updated.sizeBytes,
          })
        }}
      />

      <EditCourseAssetDialog
        kind="video"
        asset={
          editingVideo
            ? {
                id: editingVideo.id,
                title: editingVideo.title,
                fileName: editingVideo.fileName,
                fileUrl: editingVideo.videoUrl,
                sizeBytes: editingVideo.sizeBytes,
              }
            : null
        }
        open={editingVideo !== null}
        onOpenChange={(open) => {
          if (!open) setEditingVideo(null)
        }}
        onSave={(updated) => {
          if (!editingVideo) return
          onUpdateVideo(course.id, {
            ...editingVideo,
            title: updated.title,
            fileName: updated.fileName,
            videoUrl: updated.fileUrl,
            sizeBytes: updated.sizeBytes,
          })
        }}
      />
    </div>
  )
}
