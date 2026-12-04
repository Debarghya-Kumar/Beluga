import { useEffect, useMemo, useState } from 'react'
import { RiArrowLeftLine } from '@remixicon/react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { AddCourseForm } from '@/features/provider/courses/AddCourseForm'
import type { CourseInfoPatch } from '@/features/provider/courses/ProviderCourseDialogs'
import { ProviderCourseDetailView } from '@/features/provider/courses/ProviderCourseDetailView'
import { ProviderCourseListSection } from '@/features/provider/courses/ProviderCourseListSection'
import { ProviderCoursesSummaryCards } from '@/features/provider/courses/ProviderCoursesSummaryCards'
import {
  PROVIDER_STORE_UPDATED_EVENT,
  loadProviderCourses,
  saveProviderCourses,
} from '@/features/provider/provider-store'
import { FAST_TRANSITION } from '@/lib/motion'
import type {
  CourseMaterial,
  CourseVideo,
  ProviderCourse,
} from '@/types/provider'

export default function ProviderCoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const isCreatingCourse = searchParams.get('create') === '1'
  const selectedCourseId = searchParams.get('course')

  const [courses, setCourses] = useState<ProviderCourse[]>(loadProviderCourses)

  useEffect(() => {
    const syncStore = () => {
      setCourses(loadProviderCourses())
    }
    window.addEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const selectedCourse = useMemo(
    () => courses.find((course) => course.id === selectedCourseId) ?? null,
    [courses, selectedCourseId],
  )

  const commitCourses = (
    updater: (prev: ProviderCourse[]) => ProviderCourse[],
  ) => {
    setCourses((prev) => {
      const next = updater(prev)
      saveProviderCourses(next)
      return next
    })
  }

  const showAllCourses = () => {
    setSearchParams({}, { replace: true })
  }

  const showCourseDetail = (courseId: string) => {
    setSearchParams({ course: courseId }, { replace: true })
  }

  const showCreateCourse = () => {
    setSearchParams({ create: '1' }, { replace: true })
  }

  const updateCourse = (
    courseId: string,
    updater: (course: ProviderCourse) => ProviderCourse,
  ) => {
    commitCourses((prev) =>
      prev.map((course) => (course.id === courseId ? updater(course) : course)),
    )
  }

  const handleCreateCourse = (created: ProviderCourse) => {
    commitCourses((prev) => [created, ...prev])
    toast.success(`Published "${created.name}".`)
    showCourseDetail(created.id)
  }

  const handleUpdateCourseInfo = (courseId: string, patch: CourseInfoPatch) => {
    updateCourse(courseId, (course) => ({ ...course, ...patch }))
    toast.success(`Updated "${patch.name}".`)
  }

  const handleDeleteCourse = (courseId: string) => {
    const target = courses.find((course) => course.id === courseId)
    commitCourses((prev) => prev.filter((course) => course.id !== courseId))
    toast.success(`Deleted "${target?.name ?? 'course'}".`)
    showAllCourses()
  }

  const handleUpdateCertificatePdf = (
    courseId: string,
    payload: { fileName: string; fileUrl: string; sizeBytes: number },
  ) => {
    updateCourse(courseId, (course) => ({
      ...course,
      certificateFileName: payload.fileName,
      certificatePdfUrl: payload.fileUrl,
      certificateSizeBytes: payload.sizeBytes,
    }))
  }

  const handleDeleteCertificatePdf = (courseId: string) => {
    updateCourse(courseId, (course) => ({
      ...course,
      certificateFileName: null,
      certificatePdfUrl: null,
      certificateSizeBytes: null,
    }))
    toast.success('Deleted certificate PDF.')
  }

  const handleDiscontinueCourse = (courseId: string) => {
    const target = courses.find((course) => course.id === courseId)
    updateCourse(courseId, (course) => ({
      ...course,
      status: 'DISCONTINUED',
    }))
    toast.success(
      `Discontinued "${target?.name ?? 'course'}". Existing records and certificates remain intact.`,
    )
  }

  const handleKickStudent = (
    courseId: string,
    studentId: string,
    reason: string,
  ) => {
    const today = new Date().toISOString().slice(0, 10)
    const targetCourse = courses.find((course) => course.id === courseId)
    const targetStudent = targetCourse?.students.find(
      (student) => student.id === studentId,
    )

    updateCourse(courseId, (course) => ({
      ...course,
      students: course.students.map((student) =>
        student.id === studentId
          ? {
              ...student,
              status: 'KICKED',
              kickReason: reason,
              kickedAt: today,
            }
          : student,
      ),
    }))

    toast.success(
      `Kicked ${targetStudent?.profile.name ?? 'student'} from "${targetCourse?.name ?? 'course'}" with logged reason.`,
    )
  }

  const handleReorderVideos = (courseId: string, nextVideos: CourseVideo[]) => {
    updateCourse(courseId, (course) => ({ ...course, videos: nextVideos }))
    toast.success('Saved updated video order.')
  }

  const handleAddVideos = (courseId: string, addedVideos: CourseVideo[]) => {
    updateCourse(courseId, (course) => {
      const merged = [...course.videos, ...addedVideos].map((video, idx) => ({
        ...video,
        orderIndex: idx + 1,
      }))
      return { ...course, videos: merged }
    })
  }

  const handleUpdateVideo = (courseId: string, updated: CourseVideo) => {
    updateCourse(courseId, (course) => ({
      ...course,
      videos: course.videos.map((video) =>
        video.id === updated.id ? updated : video,
      ),
    }))
    toast.success(`Updated video "${updated.title}".`)
  }

  const handleRemoveVideo = (courseId: string, videoId: string) => {
    updateCourse(courseId, (course) => {
      const remaining = course.videos
        .filter((video) => video.id !== videoId)
        .map((video, idx) => ({ ...video, orderIndex: idx + 1 }))
      return { ...course, videos: remaining }
    })
    toast.success('Deleted video and updated sequence order.')
  }

  const handleAddMaterials = (
    courseId: string,
    addedMaterials: CourseMaterial[],
  ) => {
    updateCourse(courseId, (course) => ({
      ...course,
      materials: [...course.materials, ...addedMaterials],
    }))
  }

  const handleUpdateMaterial = (courseId: string, updated: CourseMaterial) => {
    updateCourse(courseId, (course) => ({
      ...course,
      materials: course.materials.map((material) =>
        material.id === updated.id ? updated : material,
      ),
    }))
    toast.success(`Updated study material "${updated.title}".`)
  }

  const handleRemoveMaterial = (courseId: string, materialId: string) => {
    updateCourse(courseId, (course) => ({
      ...course,
      materials: course.materials.filter(
        (material) => material.id !== materialId,
      ),
    }))
    toast.success('Deleted PDF study material.')
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      {isCreatingCourse ? (
        <motion.div
          key="provider-courses-add"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={FAST_TRANSITION}
          className="flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={showAllCourses}
            >
              <RiArrowLeftLine />
              Back to All Courses
            </Button>
          </div>
          <AddCourseForm
            onCreateCourse={handleCreateCourse}
            onCancel={showAllCourses}
          />
        </motion.div>
      ) : selectedCourse ? (
        <motion.div
          key={`provider-course-detail-${selectedCourse.id}`}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={FAST_TRANSITION}
        >
          <ProviderCourseDetailView
            course={selectedCourse}
            onBack={showAllCourses}
            onUpdateCourseInfo={handleUpdateCourseInfo}
            onDeleteCourse={handleDeleteCourse}
            onUpdateCertificatePdf={handleUpdateCertificatePdf}
            onDeleteCertificatePdf={handleDeleteCertificatePdf}
            onDiscontinueCourse={handleDiscontinueCourse}
            onKickStudent={handleKickStudent}
            onReorderVideos={handleReorderVideos}
            onAddVideos={handleAddVideos}
            onUpdateVideo={handleUpdateVideo}
            onRemoveVideo={handleRemoveVideo}
            onAddMaterials={handleAddMaterials}
            onUpdateMaterial={handleUpdateMaterial}
            onRemoveMaterial={handleRemoveMaterial}
          />
        </motion.div>
      ) : (
        <motion.div
          key="provider-courses-list"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={FAST_TRANSITION}
          className="flex flex-col gap-4 md:gap-6"
        >
          <ProviderCoursesSummaryCards courses={courses} />
          <ProviderCourseListSection
            courses={courses}
            onSelectCourse={showCourseDetail}
            onOpenAddCourse={showCreateCourse}
          />
        </motion.div>
      )}
    </div>
  )
}
