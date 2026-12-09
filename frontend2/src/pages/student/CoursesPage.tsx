import { useEffect, useMemo, useState } from 'react'
import {
  RiBookOpenLine,
  RiBuildingLine,
  RiCheckboxCircleLine,
  RiSparklingLine,
} from '@remixicon/react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { CollapsibleSummarySection } from '@/components/shared/CollapsibleSummarySection'
import { MobilePageTabs } from '@/components/shared/MobilePageTabs'
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/shared/MotionPrimitives'
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { ADMIN_STORE_UPDATED_EVENT } from '@/features/admin/admin-data'
import { PROVIDER_STORE_UPDATED_EVENT } from '@/features/provider/provider-store'
import {
  loadSyncedCatalogCourses,
  loadSyncedCatalogProviders,
  syncStudentEnrollmentsWithModeration,
} from '@/features/shared/platform-sync'
import { AllCoursesSection } from '@/features/student/courses/AllCoursesSection'
import { CourseDetailDialog } from '@/features/student/courses/CourseDetailDialog'
import { CourseProvidersSection } from '@/features/student/courses/CourseProvidersSection'
import { RecommendedCoursesSection } from '@/features/student/courses/RecommendedCoursesSection'
import type {
  CatalogCourse,
  CatalogProvider,
} from '@/features/student/courses/student-courses-data'
import {
  AVAILABLE_CAREER_ROLES,
  INITIAL_COVERED_SKILLS,
} from '@/features/student/dashboard/student-dashboard-data'
import { computeSkillStats } from '@/features/student/dashboard/student-skill-utils'
import {
  STUDENT_STORE_UPDATED_EVENT,
  loadStudentEnrollments,
  saveStudentEnrollments,
} from '@/features/student/student-store'
import { useStudentGoalRoles } from '@/hooks/useStudentGoalRoles'
import { FAST_TRANSITION } from '@/lib/motion'
import { ROUTES } from '@/routes/paths'
import type { StudentEnrollment } from '@/types/student'

type CoursesTab = 'all' | 'recommended' | 'providers'

function resolveCoursesTab(rawTab: string | null): CoursesTab {
  if (
    rawTab === 'all' ||
    rawTab === 'recommended' ||
    rawTab === 'providers'
  ) {
    return rawTab
  }
  return 'all'
}

export default function StudentCoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolveCoursesTab(searchParams.get('tab'))

  const [providers, setProviders] = useState<CatalogProvider[]>(
    loadSyncedCatalogProviders,
  )
  const [courses, setCourses] = useState<CatalogCourse[]>(
    loadSyncedCatalogCourses,
  )
  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>(() =>
    syncStudentEnrollmentsWithModeration(loadStudentEnrollments()),
  )
  const [selectedProviderId, setSelectedProviderId] = useState<string>('all')
  const [courseSearch, setCourseSearch] = useState<string>('')
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [inspectedCourseId, setInspectedCourseId] = useState<string | null>(
    null,
  )

  useEffect(() => {
    const syncAll = () => {
      setProviders(loadSyncedCatalogProviders())
      setCourses(loadSyncedCatalogCourses())
      setEnrollments(
        syncStudentEnrollmentsWithModeration(loadStudentEnrollments()),
      )
    }
    window.addEventListener(ADMIN_STORE_UPDATED_EVENT, syncAll)
    window.addEventListener(PROVIDER_STORE_UPDATED_EVENT, syncAll)
    window.addEventListener(STUDENT_STORE_UPDATED_EVENT, syncAll)
    return () => {
      window.removeEventListener(ADMIN_STORE_UPDATED_EVENT, syncAll)
      window.removeEventListener(PROVIDER_STORE_UPDATED_EVENT, syncAll)
      window.removeEventListener(STUDENT_STORE_UPDATED_EVENT, syncAll)
    }
  }, [])

  const { selectedRoleIds } = useStudentGoalRoles()

  const selectedRoles = useMemo(
    () =>
      AVAILABLE_CAREER_ROLES.filter((role) =>
        selectedRoleIds.includes(role.id),
      ),
    [selectedRoleIds],
  )

  const uncoveredSkillKeys = useMemo(() => {
    const stats = computeSkillStats(selectedRoles, INITIAL_COVERED_SKILLS)
    const keys = new Set<string>()
    for (const roleStat of stats.perRole) {
      for (const skill of roleStat.left) {
        keys.add(skill.trim().toLowerCase())
      }
    }
    return keys
  }, [selectedRoles])

  const enrolledCourseIds = useMemo(() => {
    const ids = new Set<string>()
    const enrolledNames = new Set(
      enrollments.map((item) => item.courseName.trim().toLowerCase()),
    )
    for (const item of enrollments) {
      ids.add(item.courseId)
    }
    for (const course of courses) {
      if (enrolledNames.has(course.name.trim().toLowerCase())) {
        ids.add(course.id)
      }
    }
    return ids
  }, [courses, enrollments])

  const inspectedCourse = useMemo(
    () => courses.find((course) => course.id === inspectedCourseId) ?? null,
    [courses, inspectedCourseId],
  )

  const handleEnroll = (course: CatalogCourse) => {
    if (enrolledCourseIds.has(course.id)) {
      toast.info(`You are already enrolled in "${course.name}".`)
      return
    }

    const newEnrollment: StudentEnrollment = {
      id: `enr-${Date.now()}`,
      courseId: course.id,
      courseName: course.name,
      providerName: course.providerName,
      status: 'IN_PROGRESS',
      progressPercent: 0,
      lastWatchedVideoId: 'vid-01',
      lastWatchedVideoTitle: 'Lesson 1: Course Introduction',
      certificateId: null,
      certificateUrl: null,
      kickReason: null,
      rejoinRequested: false,
      providerUntrusted: false,
      trustAlertMessage: null,
      remedyEligible: false,
      remedyClaimedCourseName: null,
      isFreeReplacement: false,
    }

    setEnrollments((prev) => {
      const next = [newEnrollment, ...prev]
      saveStudentEnrollments(next)
      return next
    })
    setCourses((prev) =>
      prev.map((item) =>
        item.id === course.id
          ? { ...item, enrolledCount: item.enrolledCount + 1 }
          : item,
      ),
    )
    toast.success(`Enrolled in "${course.name}" by ${course.providerName}.`)
  }

  const handleSelectProvider = (providerId: string) => {
    setSelectedProviderId(providerId)
    if (providerId !== 'all') {
      setSearchParams({ tab: 'all' }, { replace: true })
    }
  }

  const handleToggleSkill = (skill: string) => {
    setSelectedSkills((prev) => {
      const exists = prev.some(
        (item) => item.toLowerCase() === skill.toLowerCase(),
      )
      if (exists) {
        return prev.filter((item) => item.toLowerCase() !== skill.toLowerCase())
      }
      return [...prev, skill]
    })
  }

  const handleQuickFilterSkill = (skill: string) => {
    setSelectedSkills((prev) => {
      const exists = prev.some(
        (item) => item.toLowerCase() === skill.toLowerCase(),
      )
      return exists ? prev : [...prev, skill]
    })
    setSearchParams({ tab: 'all' }, { replace: true })
    toast.info(`Filtered catalog by "${skill}".`)
  }

  const handleClearFilters = () => {
    setCourseSearch('')
    setSelectedProviderId('all')
    setSelectedSkills([])
  }

  const availableCoursesCount = useMemo(
    () => courses.filter((item) => item.status === 'AVAILABLE').length,
    [courses],
  )
  const activeEnrollmentsCount = useMemo(
    () =>
      enrollments.filter(
        (item) =>
          item.status === 'IN_PROGRESS' || item.status === 'COMPLETED',
      ).length,
    [enrollments],
  )
  const gapMatchingCoursesCount = useMemo(
    () =>
      courses.filter(
        (item) =>
          item.status === 'AVAILABLE' &&
          item.skills.some((skill) =>
            uncoveredSkillKeys.has(skill.trim().toLowerCase()),
          ),
      ).length,
    [courses, uncoveredSkillKeys],
  )

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <CollapsibleSummarySection
        storageKey="skilltrack-summary-student-courses"
        title="Catalog Summary"
        summary={`${availableCoursesCount} open courses · ${activeEnrollmentsCount} enrolled · ${gapMatchingCoursesCount} match skill gaps · ${providers.length} providers`}
      >
        <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Published Catalog
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {availableCoursesCount}
                </CardTitle>
                <CardAction>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                    <RiBookOpenLine className="size-3.5 text-primary" />
                    {courses.length} total
                  </span>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Active courses open for enrollment
                </div>
                <div className="text-muted-foreground">
                  Includes free and paid tracks
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Your Enrollments
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {activeEnrollmentsCount}
                </CardTitle>
                <CardAction>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <RiCheckboxCircleLine className="size-3.5 text-primary" />
                    Active &amp; done
                  </span>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Courses already on your dashboard
                </div>
                <div className="text-muted-foreground">
                  Synced across all student views
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Goal Gap Matches
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {gapMatchingCoursesCount}
                </CardTitle>
                <CardAction>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                    <RiSparklingLine className="size-3.5 text-primary" />
                    {uncoveredSkillKeys.size} gaps
                  </span>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Cover missing goal-role skills
                </div>
                <div className="text-muted-foreground">
                  Prioritized in Recommended Courses
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="@container/card h-full">
              <CardHeader>
                <CardDescription className="line-clamp-1">
                  Verified Providers
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {providers.length}
                </CardTitle>
                <CardAction>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <RiBuildingLine className="size-3.5 text-primary" />
                    Trusted
                  </span>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
                <div className="line-clamp-1 font-medium">
                  Partner academies &amp; institutes
                </div>
                <div className="text-muted-foreground">
                  Filter catalog by organization
                </div>
              </CardFooter>
            </Card>
          </StaggerItem>
        </StaggerGroup>
      </CollapsibleSummarySection>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            setSearchParams({ tab: resolveCoursesTab(value) }, { replace: true })
          }
        }}
        className="flex flex-col gap-4"
      >
        <MobilePageTabs pathname={ROUTES.student.courses} />

        <TabsContent value="providers">
          <motion.div
            key="courses-providers"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <CourseProvidersSection
              providers={providers}
              courses={courses}
              selectedProviderId={selectedProviderId}
              onSelectProvider={handleSelectProvider}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="recommended">
          <motion.div
            key="courses-recommended"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <RecommendedCoursesSection
              courses={courses}
              selectedRoles={selectedRoles}
              coveredSkills={INITIAL_COVERED_SKILLS}
              enrolledCourseIds={enrolledCourseIds}
              onEnroll={handleEnroll}
              onInspectCourse={(course) => setInspectedCourseId(course.id)}
              onQuickFilterSkill={handleQuickFilterSkill}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="all">
          <motion.div
            key="courses-all"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <AllCoursesSection
              courses={courses}
              providers={providers}
              enrolledCourseIds={enrolledCourseIds}
              uncoveredSkillKeys={uncoveredSkillKeys}
              courseSearch={courseSearch}
              onCourseSearchChange={setCourseSearch}
              selectedProviderId={selectedProviderId}
              onProviderChange={setSelectedProviderId}
              selectedSkills={selectedSkills}
              onToggleSkill={handleToggleSkill}
              onClearFilters={handleClearFilters}
              onEnroll={handleEnroll}
              onInspectCourse={(course) => setInspectedCourseId(course.id)}
            />
          </motion.div>
        </TabsContent>
      </Tabs>

      <CourseDetailDialog
        course={inspectedCourse}
        open={inspectedCourse !== null}
        isEnrolled={
          inspectedCourse ? enrolledCourseIds.has(inspectedCourse.id) : false
        }
        uncoveredSkillKeys={uncoveredSkillKeys}
        onOpenChange={(open) => {
          if (!open) setInspectedCourseId(null)
        }}
        onEnroll={handleEnroll}
      />
    </div>
  )
}
