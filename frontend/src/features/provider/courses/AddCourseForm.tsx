import { useRef, useState } from 'react'
import {
  RiAddLine,
  RiAlertLine,
  RiArrowDownLine,
  RiArrowUpLine,
  RiAwardLine,
  RiDeleteBinLine,
  RiExternalLinkLine,
  RiFilePdf2Line,
  RiFilmLine,
  RiRestartLine,
  RiUploadCloud2Line,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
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
import { Textarea } from '@/components/ui/textarea'
import { CourseSkillsEditor } from '@/features/provider/courses/CourseSkillsEditor'
import {
  COURSE_LEVEL_OPTIONS,
  formatFileSize,
  reorderVideos,
  stripFileExtension,
  validateMp4VideoFile,
  validatePdfFile,
} from '@/features/provider/courses/provider-courses-data'
import type {
  CourseDifficulty,
  CourseMaterial,
  CourseVideo,
  ProviderCourse,
} from '@/types/provider'

interface CertificateDraft {
  fileName: string
  fileUrl: string
  sizeBytes: number
}

interface AddCourseFormErrors {
  name?: string
  description?: string
  durationDays?: string
  skills?: string
  certificate?: string
  materials?: string
}

interface AddCourseFormProps {
  onCreateCourse: (course: ProviderCourse) => void
  onCancel: () => void
}

export function AddCourseForm({
  onCreateCourse,
  onCancel,
}: AddCourseFormProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [level, setLevel] = useState<CourseDifficulty>('Intermediate')
  const [durationDays, setDurationDays] = useState('30')
  const [skills, setSkills] = useState<string[]>([])
  const [certificate, setCertificate] = useState<CertificateDraft | null>(null)
  const [materials, setMaterials] = useState<CourseMaterial[]>([])
  const [videos, setVideos] = useState<CourseVideo[]>([])
  const [errors, setErrors] = useState<AddCourseFormErrors>({})
  const [uploadNotice, setUploadNotice] = useState<string | null>(null)

  const certificateInputRef = useRef<HTMLInputElement>(null)
  const materialsInputRef = useRef<HTMLInputElement>(null)
  const videosInputRef = useRef<HTMLInputElement>(null)

  const clearFieldError = (key: keyof AddCourseFormErrors) => {
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleCertificateFile = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    if (!file) return

    const error = validatePdfFile(file)
    if (error) {
      toast.error(error)
      setErrors((prev) => ({ ...prev, certificate: error }))
      if (certificateInputRef.current) {
        certificateInputRef.current.value = ''
      }
      return
    }

    setCertificate({
      fileName: file.name,
      fileUrl: URL.createObjectURL(file),
      sizeBytes: file.size,
    })
    clearFieldError('certificate')
    toast.success(`Attached certificate template "${file.name}".`)
  }

  const handleMaterialFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const accepted: CourseMaterial[] = []
    const rejectedMessages: string[] = []

    for (const file of Array.from(files)) {
      const error = validatePdfFile(file)
      if (error) {
        rejectedMessages.push(error)
        continue
      }
      accepted.push({
        id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: stripFileExtension(file.name) || file.name,
        fileName: file.name,
        fileUrl: URL.createObjectURL(file),
        sizeBytes: file.size,
      })
    }

    if (accepted.length > 0) {
      setMaterials((prev) => [...prev, ...accepted])
      clearFieldError('materials')
      toast.success(
        `Added ${accepted.length} PDF study ${accepted.length === 1 ? 'material' : 'materials'}.`,
      )
    }
    if (rejectedMessages.length > 0) {
      const combined = rejectedMessages.join(' ')
      setUploadNotice(combined)
      toast.error(rejectedMessages[0])
    }
    if (materialsInputRef.current) {
      materialsInputRef.current.value = ''
    }
  }

  const handleVideoFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const accepted: CourseVideo[] = []
    const rejectedMessages: string[] = []
    let nextOrder = videos.length + 1

    for (const file of Array.from(files)) {
      const error = validateMp4VideoFile(file)
      if (error) {
        rejectedMessages.push(error)
        continue
      }
      accepted.push({
        id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: stripFileExtension(file.name) || file.name,
        orderIndex: nextOrder,
        fileName: file.name,
        videoUrl: URL.createObjectURL(file),
        sizeBytes: file.size,
      })
      nextOrder += 1
    }

    if (accepted.length > 0) {
      setVideos((prev) => [...prev, ...accepted])
      setUploadNotice(null)
      toast.success(
        `Added ${accepted.length} MP4 ${accepted.length === 1 ? 'video' : 'videos'} in sequence.`,
      )
    }
    if (rejectedMessages.length > 0) {
      const combined = rejectedMessages.join(' ')
      setUploadNotice(combined)
      toast.error(rejectedMessages[0])
    }
    if (videosInputRef.current) {
      videosInputRef.current.value = ''
    }
  }

  const handleMoveVideo = (index: number, direction: -1 | 1) => {
    setVideos((prev) => reorderVideos(prev, index, index + direction))
  }

  const handleRemoveVideo = (videoId: string) => {
    setVideos((prev) =>
      prev
        .filter((item) => item.id !== videoId)
        .map((item, idx) => ({ ...item, orderIndex: idx + 1 })),
    )
  }

  const handleReset = () => {
    setName('')
    setDescription('')
    setLevel('Intermediate')
    setDurationDays('30')
    setSkills([])
    setCertificate(null)
    setMaterials([])
    setVideos([])
    setErrors({})
    setUploadNotice(null)
    if (certificateInputRef.current) certificateInputRef.current.value = ''
    if (materialsInputRef.current) materialsInputRef.current.value = ''
    if (videosInputRef.current) videosInputRef.current.value = ''
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors: AddCourseFormErrors = {}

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
      nextErrors.skills = 'Add at least one skill covered by this course.'
    }
    if (!certificate) {
      nextErrors.certificate = 'Upload a certificate template in PDF format.'
    }
    if (materials.length === 0) {
      nextErrors.materials = 'Upload at least one study material in PDF format.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      toast.error('Please complete the required course fields before publishing.')
      return
    }

    const createdCourse: ProviderCourse = {
      id: `course-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      level,
      durationDays: parsedDuration,
      avgRating: 0,
      status: 'AVAILABLE',
      skills,
      certificatePdfUrl: certificate?.fileUrl ?? null,
      certificateFileName: certificate?.fileName ?? null,
      certificateSizeBytes: certificate?.sizeBytes ?? null,
      materials,
      videos: videos.map((video, idx) => ({
        ...video,
        orderIndex: idx + 1,
      })),
      students: [],
    }

    onCreateCourse(createdCourse)
    handleReset()
  }

  const errorCount = Object.keys(errors).length

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {uploadNotice ? (
        <Alert
          variant="destructive"
          onClose={() => setUploadNotice(null)}
          closeLabel="Dismiss upload error"
        >
          <RiAlertLine />
          <AlertTitle>File check notice</AlertTitle>
          <AlertDescription>{uploadNotice}</AlertDescription>
        </Alert>
      ) : null}

      {errorCount > 0 ? (
        <Alert variant="destructive">
          <RiAlertLine />
          <AlertTitle>
            Please resolve {errorCount} required{' '}
            {errorCount === 1 ? 'item' : 'items'}
          </AlertTitle>
          <AlertDescription>
            {Object.values(errors).join(' ')}
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>
            Enter course title, overview, difficulty level, duration in days,
            covered skills, and the certificate PDF template.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Field data-invalid={Boolean(errors.name)}>
                  <FieldLabel htmlFor="course-name">Course Name</FieldLabel>
                  <Input
                    id="course-name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value)
                      clearFieldError('name')
                    }}
                    placeholder="e.g. Zero-Trust Kubernetes & Service Mesh"
                  />
                  {errors.name ? <FieldError>{errors.name}</FieldError> : null}
                </Field>
              </div>

              <div className="lg:col-span-3">
                <Field>
                  <FieldLabel htmlFor="course-level">Level</FieldLabel>
                  <Select
                    value={level}
                    onValueChange={(value) => {
                      if (value) setLevel(value as CourseDifficulty)
                    }}
                  >
                    <SelectTrigger id="course-level" className="w-full">
                      <SelectValue>
                        {(value: string | null) => value ?? 'Intermediate'}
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
              </div>

              <div className="lg:col-span-3">
                <Field data-invalid={Boolean(errors.durationDays)}>
                  <FieldLabel htmlFor="course-duration">
                    Duration (in days)
                  </FieldLabel>
                  <Input
                    id="course-duration"
                    type="number"
                    min={1}
                    max={365}
                    value={durationDays}
                    onChange={(event) => {
                      setDurationDays(event.target.value)
                      clearFieldError('durationDays')
                    }}
                  />
                  {errors.durationDays ? (
                    <FieldError>{errors.durationDays}</FieldError>
                  ) : null}
                </Field>
              </div>
            </div>

            <Field data-invalid={Boolean(errors.description)}>
              <FieldLabel htmlFor="course-description">Description</FieldLabel>
              <Textarea
                id="course-description"
                rows={3}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value)
                  clearFieldError('description')
                }}
                placeholder="Summarize what students build, prerequisites, and practical outcomes..."
              />
              {errors.description ? (
                <FieldError>{errors.description}</FieldError>
              ) : null}
            </Field>

            <CourseSkillsEditor
              idPrefix="add-course"
              skills={skills}
              error={errors.skills}
              onChange={(nextSkills) => {
                setSkills(nextSkills)
                if (nextSkills.length > 0) {
                  clearFieldError('skills')
                }
              }}
            />

            <Field data-invalid={Boolean(errors.certificate)}>
              <FieldLabel>Upload Certificate as PDF</FieldLabel>
              <input
                ref={certificateInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(event) => handleCertificateFile(event.target.files)}
              />
              {certificate ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/25 p-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-background text-primary">
                      <RiAwardLine className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {certificate.fileName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Certificate PDF ({formatFileSize(certificate.sizeBytes)})
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={() =>
                        window.open(
                          certificate.fileUrl,
                          '_blank',
                          'noopener,noreferrer',
                        )
                      }
                    >
                      <RiExternalLinkLine />
                      Preview
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={() => certificateInputRef.current?.click()}
                    >
                      Replace
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => {
                        setCertificate(null)
                        if (certificateInputRef.current) {
                          certificateInputRef.current.value = ''
                        }
                      }}
                    >
                      <RiDeleteBinLine />
                      Delete
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed bg-muted/15 p-4">
                  <div className="flex items-center gap-3">
                    <RiAwardLine className="size-5 shrink-0 text-primary" />
                    <div>
                      <p className="text-sm font-medium">
                        Attach course completion certificate
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PDF format only, up to 10 MB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => certificateInputRef.current?.click()}
                  >
                    <RiUploadCloud2Line />
                    Choose PDF
                  </Button>
                </div>
              )}
              {errors.certificate ? (
                <FieldError>{errors.certificate}</FieldError>
              ) : null}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiFilePdf2Line className="size-4 text-primary" />
            Study Materials
          </CardTitle>
          <CardDescription>
            Upload all study materials in PDF format (up to 10 MB per file).
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-3">
          <input
            ref={materialsInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            className="hidden"
            onChange={(event) => handleMaterialFiles(event.target.files)}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed bg-muted/15 p-4">
            <div className="flex items-center gap-3">
              <RiFilePdf2Line className="size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-medium">
                  Upload PDF guides, labs, and handouts
                </p>
                <p className="text-xs text-muted-foreground">
                  Select one or multiple PDF files
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => materialsInputRef.current?.click()}
            >
              <RiUploadCloud2Line />
              Upload PDFs
            </Button>
          </div>

          {errors.materials ? (
            <FieldError>{errors.materials}</FieldError>
          ) : null}

          {materials.length > 0 ? (
            <div className="flex flex-col gap-2">
              {materials.map((material) => (
                <div
                  key={material.id}
                  className="flex flex-wrap items-center gap-2.5 rounded-lg border p-3"
                >
                  <RiFilePdf2Line className="size-4 shrink-0 text-primary" />
                  <Input
                    value={material.title}
                    onChange={(event) =>
                      setMaterials((prev) =>
                        prev.map((item) =>
                          item.id === material.id
                            ? { ...item, title: event.target.value }
                            : item,
                        ),
                      )
                    }
                    aria-label="Study material title"
                    className="h-8 min-w-44 flex-1"
                  />
                  <span className="text-xs text-muted-foreground">
                    {material.fileName} ({formatFileSize(material.sizeBytes)})
                  </span>
                  <ActionTooltip label="Remove PDF material">
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="outline"
                      aria-label={`Remove ${material.fileName}`}
                      onClick={() =>
                        setMaterials((prev) =>
                          prev.filter((item) => item.id !== material.id),
                        )
                      }
                    >
                      <RiDeleteBinLine />
                    </Button>
                  </ActionTooltip>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiFilmLine className="size-4 text-primary" />
            Videos (optional)
          </CardTitle>
          <CardDescription>
            Upload all videos in playback order, in MP4 format. Each video must
            be under 200 MB.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-3">
          <input
            ref={videosInputRef}
            type="file"
            accept=".mp4,video/mp4"
            multiple
            className="hidden"
            onChange={(event) => handleVideoFiles(event.target.files)}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed bg-muted/15 p-4">
            <div className="flex items-center gap-3">
              <RiFilmLine className="size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-medium">
                  Upload ordered course videos
                </p>
                <p className="text-xs text-muted-foreground">
                  MP4 format only, strictly under 200 MB per video
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => videosInputRef.current?.click()}
            >
              <RiUploadCloud2Line />
              Upload MP4 Videos
            </Button>
          </div>

          <FieldDescription>
            Use the Up and Down buttons on each uploaded video to set exact
            student lesson order.
          </FieldDescription>

          {videos.length > 0 ? (
            <div className="flex flex-col gap-2">
              {videos.map((video, index) => (
                <div
                  key={video.id}
                  className="flex flex-wrap items-center gap-2.5 rounded-lg border p-3"
                >
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold tabular-nums">
                    {video.orderIndex}
                  </span>
                  <Input
                    value={video.title}
                    onChange={(event) =>
                      setVideos((prev) =>
                        prev.map((item) =>
                          item.id === video.id
                            ? { ...item, title: event.target.value }
                            : item,
                        ),
                      )
                    }
                    aria-label={`Lesson ${video.orderIndex} title`}
                    className="h-8 min-w-44 flex-1"
                  />
                  <span className="text-xs text-muted-foreground">
                    {video.fileName} ({formatFileSize(video.sizeBytes)})
                  </span>
                  <div className="flex items-center gap-1">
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
                        disabled={index === videos.length - 1}
                        aria-label={`Move ${video.title} down`}
                        onClick={() => handleMoveVideo(index, 1)}
                      >
                        <RiArrowDownLine />
                      </Button>
                    </ActionTooltip>
                    <ActionTooltip label="Remove video">
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="outline"
                        aria-label={`Remove ${video.title}`}
                        onClick={() => handleRemoveVideo(video.id)}
                      >
                        <RiDeleteBinLine />
                      </Button>
                    </ActionTooltip>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" variant="outline" onClick={handleReset}>
          <RiRestartLine />
          Reset Form
        </Button>
        <Button type="submit">
          <RiAddLine />
          Publish Course
        </Button>
      </div>
    </form>
  )
}
