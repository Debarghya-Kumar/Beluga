import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { MobilePageTabs } from '@/components/shared/MobilePageTabs'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { ADMIN_STORE_UPDATED_EVENT } from '@/features/admin/admin-data'
import { syncStudentEnrollmentsWithModeration } from '@/features/shared/platform-sync'
import { CertificatesSection } from '@/features/student/dashboard/CertificatesSection'
import { EnrolledCoursesSection } from '@/features/student/dashboard/EnrolledCoursesSection'
import { PortfolioSection } from '@/features/student/dashboard/PortfolioSection'
import { RolesAndSkillsSection } from '@/features/student/dashboard/RolesAndSkillsSection'
import { StudyOverviewSection } from '@/features/student/dashboard/StudyOverviewSection'
import {
  ALTERNATIVE_COURSE_OFFERS,
  AVAILABLE_CAREER_ROLES,
  INITIAL_COVERED_SKILLS,
  INITIAL_STUDY_CONSISTENCY,
} from '@/features/student/dashboard/student-dashboard-data'
import { computeSkillStats } from '@/features/student/dashboard/student-skill-utils'
import { StudentSummaryCards } from '@/features/student/dashboard/StudentSummaryCards'
import {
  STUDENT_STORE_UPDATED_EVENT,
  loadStudentCoupons,
  loadStudentEnrollments,
  loadStudentProjects,
  loadStudentResumes,
  saveStudentCoupons,
  saveStudentEnrollments,
  saveStudentProjects,
  saveStudentResumes,
} from '@/features/student/student-store'
import { useStudentCertificates } from '@/hooks/useStudentCertificates'
import { useStudentGoalRoles } from '@/hooks/useStudentGoalRoles'
import { FAST_TRANSITION } from '@/lib/motion'
import { ROUTES } from '@/routes/paths'
import type {
  AlternativeCourseOffer,
  StudentCertificate,
  StudentCoupon,
  StudentEnrollment,
  StudentProject,
  StudentResume,
} from '@/types/student'

type DashboardTab =
  | 'enrolled'
  | 'roles'
  | 'skills'
  | 'certificates'
  | 'projects'
  | 'resumes'

function resolveDashboardTab(rawTab: string | null): DashboardTab {
  if (
    rawTab === 'enrolled' ||
    rawTab === 'roles' ||
    rawTab === 'skills' ||
    rawTab === 'certificates' ||
    rawTab === 'projects' ||
    rawTab === 'resumes'
  ) {
    return rawTab
  }
  return 'enrolled'
}

export default function StudentDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolveDashboardTab(searchParams.get('tab'))

  const { selectedRoleIds, addGoalRole, removeGoalRole } = useStudentGoalRoles()
  const { certificates, addCertificate } = useStudentCertificates()
  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>(() =>
    syncStudentEnrollmentsWithModeration(loadStudentEnrollments()),
  )
  const [coupons, setCoupons] = useState<StudentCoupon[]>(loadStudentCoupons)
  const [projects, setProjects] =
    useState<StudentProject[]>(loadStudentProjects)
  const [resumes, setResumes] = useState<StudentResume[]>(loadStudentResumes)

  useEffect(() => {
    const syncStore = () => {
      setEnrollments(
        syncStudentEnrollmentsWithModeration(loadStudentEnrollments()),
      )
      setCoupons(loadStudentCoupons())
      setProjects(loadStudentProjects())
      setResumes(loadStudentResumes())
    }
    window.addEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
    window.addEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
      window.removeEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const selectedRoles = useMemo(
    () =>
      AVAILABLE_CAREER_ROLES.filter((role) =>
        selectedRoleIds.includes(role.id),
      ),
    [selectedRoleIds],
  )

  const skillStats = useMemo(
    () => computeSkillStats(selectedRoles, INITIAL_COVERED_SKILLS),
    [selectedRoles],
  )

  const handleAddRole = (roleId: string) => {
    addGoalRole(roleId)
    const added = AVAILABLE_CAREER_ROLES.find((r) => r.id === roleId)
    if (added) {
      toast.success(`Added "${added.title}" to your goal roles.`)
    }
  }

  const handleRemoveRole = (roleId: string) => {
    removeGoalRole(roleId)
    toast.success('Removed goal role from dashboard.')
  }

  const handleReviseCourse = (enrollmentId: string) => {
    setEnrollments((prev) => {
      const next = prev.map((item) =>
        item.id === enrollmentId
          ? {
              ...item,
              status: 'IN_PROGRESS' as const,
              progressPercent: 0,
              lastWatchedVideoId: 'vid-01',
              lastWatchedVideoTitle: 'Lesson 1: Course Introduction',
            }
          : item,
      )
      saveStudentEnrollments(next)
      return next
    })
    toast.success(
      'Course restarted from the beginning. Your earned certificate stays intact.',
    )
  }

  const handleResumeCourse = (enrollmentId: string) => {
    const course = enrollments.find((item) => item.id === enrollmentId)
    if (!course) return
    toast.info(
      `Resuming "${course.courseName}" at ${course.lastWatchedVideoTitle ?? 'Lesson 1'}.`,
    )
  }

  const handleRequestRejoin = (enrollmentId: string, _message: string) => {
    setEnrollments((prev) => {
      const next = prev.map((item) =>
        item.id === enrollmentId ? { ...item, rejoinRequested: true } : item,
      )
      saveStudentEnrollments(next)
      return next
    })
    toast.success('Rejoin request sent to course provider.')
  }

  const handleClaimAlternative = (
    enrollmentId: string,
    offer: AlternativeCourseOffer,
  ) => {
    const source = enrollments.find((item) => item.id === enrollmentId)
    if (!source || !source.remedyEligible) return

    const replacementEnrollment: StudentEnrollment = {
      id: `enr-free-${Date.now()}`,
      courseId: offer.id,
      courseName: offer.courseName,
      providerName: offer.providerName,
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
      isFreeReplacement: true,
    }

    const newCoupon: StudentCoupon = {
      id: `cpn-${Date.now()}`,
      code: `ST95-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      discountPercent: 95,
      status: 'ACTIVE',
      expiresAt: '2027-06-01',
      sourceCourseName: source.courseName,
    }

    setEnrollments((prev) => {
      const next = [
        replacementEnrollment,
        ...prev.map((item) =>
          item.id === enrollmentId
            ? {
                ...item,
                remedyEligible: false,
                remedyClaimedCourseName: offer.courseName,
              }
            : item,
        ),
      ]
      saveStudentEnrollments(next)
      return next
    })
    setCoupons((prev) => {
      const next = [newCoupon, ...prev]
      saveStudentCoupons(next)
      return next
    })
    toast.success(
      `Enrolled free in "${offer.courseName}" and issued 95% coupon ${newCoupon.code}.`,
      {
        action: {
          label: 'Copy',
          onClick: () => {
            void navigator.clipboard?.writeText(newCoupon.code)
          },
        },
      },
    )
  }

  const handleAddCertificate = (
    cert: Omit<StudentCertificate, 'id' | 'source'>,
  ) => {
    const next = addCertificate(cert)
    toast.success(`Added external certificate "${next.title}".`)
  }

  const handleAddProject = (project: Omit<StudentProject, 'id'>) => {
    const nextProject: StudentProject = {
      ...project,
      id: `proj-${Date.now()}`,
    }
    setProjects((prev) => {
      const next = [nextProject, ...prev]
      saveStudentProjects(next)
      return next
    })
    toast.success(`Attached project "${nextProject.title}".`)
  }

  const handleAddResume = (
    resume: Omit<StudentResume, 'id' | 'uploadedAt'>,
  ) => {
    const nextResume: StudentResume = {
      ...resume,
      id: `res-${Date.now()}`,
      uploadedAt: new Date().toISOString().slice(0, 10),
    }
    setResumes((prev) => {
      const next = [nextResume, ...prev]
      saveStudentResumes(next)
      return next
    })
    toast.success(`Uploaded resume "${nextResume.label}".`)
  }

  const handleSetPrimaryResume = (resumeId: string) => {
    setResumes((prev) => {
      const next = prev.map((item) => ({
        ...item,
        isPrimary: item.id === resumeId,
      }))
      saveStudentResumes(next)
      return next
    })
    toast.success('Updated primary resume.')
  }

  const handleRemoveResume = (resumeId: string) => {
    setResumes((prev) => {
      const next = prev.filter((item) => item.id !== resumeId)
      saveStudentResumes(next)
      return next
    })
    toast.success('Removed resume.')
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <StudentSummaryCards
        coveredUniqueSkills={skillStats.coveredUnique}
        totalUniqueSkills={skillStats.totalUnique}
        skillScorePercent={skillStats.scorePercent}
        selectedRoleCount={selectedRoles.length}
        enrollments={enrollments}
        certificateCount={certificates.length}
        projectCount={projects.length}
        activeCouponCount={
          coupons.filter((c) => c.status === 'ACTIVE').length
        }
      />

      <StudyOverviewSection data={INITIAL_STUDY_CONSISTENCY} />

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            setSearchParams(
              { tab: resolveDashboardTab(value) },
              { replace: true },
            )
          }
        }}
        className="flex flex-col gap-4"
      >
          <MobilePageTabs pathname={ROUTES.student.dashboard} />

          <TabsContent value="roles">
            <motion.div
              key="dash-roles"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={FAST_TRANSITION}
            >
              <RolesAndSkillsSection
                view="roles"
                selectedRoles={selectedRoles}
                allRoles={AVAILABLE_CAREER_ROLES}
                skillStats={skillStats}
                onAddRole={handleAddRole}
                onRemoveRole={handleRemoveRole}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="certificates">
            <motion.div
              key="dash-certificates"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={FAST_TRANSITION}
            >
              <CertificatesSection
                certificates={certificates}
                coupons={coupons}
                onAddCertificate={handleAddCertificate}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="skills">
            <motion.div
              key="dash-skills"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={FAST_TRANSITION}
            >
              <RolesAndSkillsSection
                view="skills"
                selectedRoles={selectedRoles}
                allRoles={AVAILABLE_CAREER_ROLES}
                skillStats={skillStats}
                onAddRole={handleAddRole}
                onRemoveRole={handleRemoveRole}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="enrolled">
            <motion.div
              key="dash-enrolled"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={FAST_TRANSITION}
            >
              <EnrolledCoursesSection
                enrollments={enrollments}
                alternativeOffers={ALTERNATIVE_COURSE_OFFERS}
                onReviseCourse={handleReviseCourse}
                onResumeCourse={handleResumeCourse}
                onRequestRejoin={handleRequestRejoin}
                onClaimAlternative={handleClaimAlternative}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="projects">
            <motion.div
              key="dash-projects"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={FAST_TRANSITION}
            >
              <PortfolioSection
                view="projects"
                projects={projects}
                resumes={resumes}
                onAddProject={handleAddProject}
                onAddResume={handleAddResume}
                onSetPrimaryResume={handleSetPrimaryResume}
                onRemoveResume={handleRemoveResume}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="resumes">
            <motion.div
              key="dash-resumes"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={FAST_TRANSITION}
            >
              <PortfolioSection
                view="resumes"
                projects={projects}
                resumes={resumes}
                onAddProject={handleAddProject}
                onAddResume={handleAddResume}
                onSetPrimaryResume={handleSetPrimaryResume}
                onRemoveResume={handleRemoveResume}
              />
            </motion.div>
          </TabsContent>
      </Tabs>
    </div>
  )
}
