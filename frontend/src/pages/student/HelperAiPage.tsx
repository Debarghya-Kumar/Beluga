import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ADMIN_STORE_UPDATED_EVENT } from '@/features/admin/admin-data'
import { PROVIDER_STORE_UPDATED_EVENT } from '@/features/provider/provider-store'
import {
  loadSyncedCatalogCourses,
  syncStudentEnrollmentsWithModeration,
} from '@/features/shared/platform-sync'
import { CourseDetailDialog } from '@/features/student/courses/CourseDetailDialog'
import type { CatalogCourse } from '@/features/student/courses/student-courses-data'
import { INITIAL_COVERED_SKILLS } from '@/features/student/dashboard/student-dashboard-data'
import { computeSkillStats } from '@/features/student/dashboard/student-skill-utils'
import {
  analyzeResumeAtsScore,
  buildSampleJobDescription,
} from '@/features/student/helper-ai/ats-scoring'
import {
  analyzeResumeForRoles,
  buildSampleResumeText,
  extractSkillsFromResumeText,
} from '@/features/student/helper-ai/helper-ai-analysis'
import {
  HelperAiWorkspace,
  type HelperAiTab,
} from '@/features/student/helper-ai/HelperAiWorkspace'
import { CATALOG_CAREER_ROLES } from '@/features/student/roles/student-roles-data'
import {
  STUDENT_STORE_UPDATED_EVENT,
  loadStudentEnrollments,
  loadStudentResumes,
  saveStudentEnrollments,
} from '@/features/student/student-store'
import { useStudentGoalRoles } from '@/hooks/useStudentGoalRoles'
import type { StudentEnrollment, StudentResume } from '@/types/student'

interface SnapshotConfig {
  resumeText: string
  includeProfileSkills: boolean
  targetRoleIds: string[]
}

interface AtsSnapshotConfig {
  resumeText: string
  targetRoleId: string
  jobDescription: string
}

const ANALYZE_DELAY_MS = 320

function resolveHelperAiTab(rawTab: string | null): HelperAiTab {
  if (
    rawTab === 'chat' ||
    rawTab === 'gap-check' ||
    rawTab === 'suggestions' ||
    rawTab === 'ats-score'
  ) {
    return rawTab
  }
  return 'chat'
}

export default function StudentHelperAiPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolveHelperAiTab(searchParams.get('tab'))

  const { selectedRoleIds: goalRoleIds } = useStudentGoalRoles()
  const [courses, setCourses] = useState<CatalogCourse[]>(
    loadSyncedCatalogCourses,
  )
  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>(() =>
    syncStudentEnrollmentsWithModeration(loadStudentEnrollments()),
  )
  const [resumes, setResumes] = useState<StudentResume[]>(loadStudentResumes)
  const [inspectedCourseId, setInspectedCourseId] = useState<string | null>(
    null,
  )

  useEffect(() => {
    const syncStores = () => {
      setCourses(loadSyncedCatalogCourses())
      setEnrollments(
        syncStudentEnrollmentsWithModeration(loadStudentEnrollments()),
      )
      setResumes(loadStudentResumes())
    }
    window.addEventListener(STUDENT_STORE_UPDATED_EVENT, syncStores)
    window.addEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStores)
    window.addEventListener(ADMIN_STORE_UPDATED_EVENT, syncStores)
    return () => {
      window.removeEventListener(STUDENT_STORE_UPDATED_EVENT, syncStores)
      window.removeEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStores)
      window.removeEventListener(ADMIN_STORE_UPDATED_EVENT, syncStores)
    }
  }, [])

  const defaultResume =
    resumes.find((item) => item.isPrimary) ?? resumes[0] ?? null
  const defaultResumeText = defaultResume
    ? buildSampleResumeText(defaultResume)
    : ''
  const defaultAtsRole =
    CATALOG_CAREER_ROLES.find((role) => role.id === goalRoleIds[0]) ??
    CATALOG_CAREER_ROLES[0] ??
    null
  const defaultAtsRoleId = defaultAtsRole?.id ?? 'custom'
  const defaultAtsJd = defaultAtsRole
    ? buildSampleJobDescription(defaultAtsRole)
    : ''

  const [resumeSource, setResumeSource] = useState<string>(
    defaultResume?.id ?? 'custom',
  )
  const [customFileName, setCustomFileName] = useState<string | null>(null)
  const [pendingBinaryFileName, setPendingBinaryFileName] = useState<
    string | null
  >(null)
  const [resumeText, setResumeText] = useState<string>(defaultResumeText)
  const [includeProfileSkills, setIncludeProfileSkills] = useState<boolean>(true)
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(() =>
    goalRoleIds.length > 0
      ? goalRoleIds
      : CATALOG_CAREER_ROLES[0]
        ? [CATALOG_CAREER_ROLES[0].id]
        : [],
  )
  const [snapshot, setSnapshot] = useState<SnapshotConfig>(() => ({
    resumeText: defaultResumeText,
    includeProfileSkills: true,
    targetRoleIds:
      goalRoleIds.length > 0
        ? goalRoleIds
        : CATALOG_CAREER_ROLES[0]
          ? [CATALOG_CAREER_ROLES[0].id]
          : [],
  }))
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [focusGapSkill, setFocusGapSkill] = useState<string>('all')

  const [atsTargetRoleId, setAtsTargetRoleId] =
    useState<string>(defaultAtsRoleId)
  const [atsJobDescription, setAtsJobDescription] =
    useState<string>(defaultAtsJd)
  const [atsSnapshot, setAtsSnapshot] = useState<AtsSnapshotConfig>(() => ({
    resumeText: defaultResumeText,
    targetRoleId: defaultAtsRoleId,
    jobDescription: defaultAtsJd,
  }))
  const [isAnalyzingAts, setIsAnalyzingAts] = useState(false)

  const analyzeTimerRef = useRef<number | null>(null)
  const atsTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (analyzeTimerRef.current !== null) {
        window.clearTimeout(analyzeTimerRef.current)
      }
      if (atsTimerRef.current !== null) {
        window.clearTimeout(atsTimerRef.current)
      }
    }
  }, [])

  const enrolledCourseIds = useMemo(() => {
    const ids = new Set<string>()
    const names = new Set(
      enrollments.map((item) => item.courseName.trim().toLowerCase()),
    )
    for (const item of enrollments) {
      ids.add(item.courseId)
    }
    for (const course of courses) {
      if (names.has(course.name.trim().toLowerCase())) {
        ids.add(course.id)
      }
    }
    return ids
  }, [courses, enrollments])

  const liveDetectedSkills = useMemo(
    () => extractSkillsFromResumeText(resumeText, includeProfileSkills),
    [includeProfileSkills, resumeText],
  )

  const snapshotRoles = useMemo(
    () =>
      CATALOG_CAREER_ROLES.filter((role) =>
        snapshot.targetRoleIds.includes(role.id),
      ),
    [snapshot.targetRoleIds],
  )

  const analysis = useMemo(() => {
    const detected = extractSkillsFromResumeText(
      snapshot.resumeText,
      snapshot.includeProfileSkills,
    )
    return analyzeResumeForRoles(
      detected,
      snapshotRoles,
      courses,
      enrolledCourseIds,
    )
  }, [
    courses,
    enrolledCourseIds,
    snapshot.includeProfileSkills,
    snapshot.resumeText,
    snapshotRoles,
  ])

  const hasUnsyncedChanges =
    resumeText !== snapshot.resumeText ||
    includeProfileSkills !== snapshot.includeProfileSkills ||
    selectedRoleIds.join(',') !== snapshot.targetRoleIds.join(',')

  const atsSnapshotRole = useMemo(
    () =>
      CATALOG_CAREER_ROLES.find((role) => role.id === atsSnapshot.targetRoleId) ??
      null,
    [atsSnapshot.targetRoleId],
  )

  const atsAnalysis = useMemo(
    () =>
      analyzeResumeAtsScore({
        resumeText: atsSnapshot.resumeText,
        targetRole: atsSnapshotRole,
        jobDescription: atsSnapshot.jobDescription,
      }),
    [atsSnapshot.jobDescription, atsSnapshot.resumeText, atsSnapshotRole],
  )

  const hasUnsyncedAtsChanges =
    resumeText !== atsSnapshot.resumeText ||
    atsTargetRoleId !== atsSnapshot.targetRoleId ||
    atsJobDescription !== atsSnapshot.jobDescription

  const selectedGoalRoles = useMemo(
    () =>
      CATALOG_CAREER_ROLES.filter((role) => goalRoleIds.includes(role.id)),
    [goalRoleIds],
  )

  const uncoveredSkillKeys = useMemo(() => {
    const stats = computeSkillStats(selectedGoalRoles, INITIAL_COVERED_SKILLS)
    const keys = new Set<string>()
    for (const roleStat of stats.perRole) {
      for (const skill of roleStat.left) {
        keys.add(skill.trim().toLowerCase())
      }
    }
    return keys
  }, [selectedGoalRoles])

  const inspectedCourse = useMemo(
    () => courses.find((course) => course.id === inspectedCourseId) ?? null,
    [courses, inspectedCourseId],
  )

  const switchTab = (nextTab: HelperAiTab) => {
    setSearchParams({ tab: nextTab }, { replace: true })
  }

  const handleSelectResumeSource = (nextSource: string) => {
    setResumeSource(nextSource)
    if (nextSource === 'custom') return
    const found = resumes.find((item) => item.id === nextSource)
    if (found) {
      setCustomFileName(null)
      setPendingBinaryFileName(null)
      setResumeText(buildSampleResumeText(found))
    }
  }

  const handleUploadFile = async (file: File) => {
    setResumeSource('custom')
    setCustomFileName(file.name)

    const lowerName = file.name.toLowerCase()
    const isPlainText =
      file.type.startsWith('text/') ||
      lowerName.endsWith('.txt') ||
      lowerName.endsWith('.md')

    if (isPlainText) {
      try {
        const text = await file.text()
        if (text.trim().length > 0) {
          setPendingBinaryFileName(null)
          setResumeText(text)
          toast.success(`Loaded resume text from "${file.name}".`)
          return
        }
      } catch {
        toast.error(`Unable to read "${file.name}".`)
        return
      }
    }

    setPendingBinaryFileName(file.name)
    toast.info(
      `Selected "${file.name}". Paste key sections or skills below before running the scan.`,
    )
  }

  const handleToggleTargetRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId],
    )
  }

  const handleResetToGoalRoles = () => {
    if (goalRoleIds.length === 0) {
      toast.info(
        'No goal roles set yet. Pick roles below or add them on All Roles.',
      )
      return
    }
    setSelectedRoleIds(goalRoleIds)
  }

  const handleRunAnalysis = () => {
    if (isAnalyzing) return
    if (analyzeTimerRef.current !== null) {
      window.clearTimeout(analyzeTimerRef.current)
    }

    setIsAnalyzing(true)
    setFocusGapSkill('all')

    const nextSnapshot: SnapshotConfig = {
      resumeText,
      includeProfileSkills,
      targetRoleIds: [...selectedRoleIds],
    }

    analyzeTimerRef.current = window.setTimeout(() => {
      analyzeTimerRef.current = null
      setSnapshot(nextSnapshot)
      setIsAnalyzing(false)
      toast.success('Updated skill-gap check and course recommendations.')
    }, ANALYZE_DELAY_MS)
  }

  const handleSelectAtsTargetRole = (nextRoleId: string) => {
    const prevRole = CATALOG_CAREER_ROLES.find(
      (role) => role.id === atsTargetRoleId,
    )
    const nextRole = CATALOG_CAREER_ROLES.find((role) => role.id === nextRoleId)
    setAtsTargetRoleId(nextRoleId)

    const currentTrimmed = atsJobDescription.trim()
    const prevSample = prevRole ? buildSampleJobDescription(prevRole).trim() : ''
    if (
      nextRole &&
      (currentTrimmed.length === 0 || currentTrimmed === prevSample)
    ) {
      setAtsJobDescription(buildSampleJobDescription(nextRole))
    }
  }

  const handleFillAtsSampleJd = () => {
    const selectedRole = CATALOG_CAREER_ROLES.find(
      (role) => role.id === atsTargetRoleId,
    )
    if (!selectedRole) {
      toast.info('Select a target role first to load its sample job description.')
      return
    }
    setAtsJobDescription(buildSampleJobDescription(selectedRole))
    toast.success(`Loaded sample job description for ${selectedRole.title}.`)
  }

  const handleRunAtsAnalysis = () => {
    if (isAnalyzingAts) return
    if (atsTimerRef.current !== null) {
      window.clearTimeout(atsTimerRef.current)
    }

    setIsAnalyzingAts(true)
    const nextSnapshot: AtsSnapshotConfig = {
      resumeText,
      targetRoleId: atsTargetRoleId,
      jobDescription: atsJobDescription,
    }

    atsTimerRef.current = window.setTimeout(() => {
      atsTimerRef.current = null
      setAtsSnapshot(nextSnapshot)
      setIsAnalyzingAts(false)
      toast.success('Updated resume ATS score report.')
    }, ANALYZE_DELAY_MS)
  }

  const handleSelectGapForSuggestions = (skillKey: string) => {
    setFocusGapSkill(skillKey)
    switchTab('suggestions')
  }

  const handleEnroll = (course: CatalogCourse) => {
    if (enrolledCourseIds.has(course.id)) {
      toast.info(`You are already enrolled in "${course.name}".`)
      return
    }

    const newEnrollment: StudentEnrollment = {
      id: `enr-ai-${Date.now()}`,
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

  return (
    <>
      <HelperAiWorkspace
        activeTab={activeTab}
        onSwitchTab={switchTab}
        resumes={resumes}
        roles={CATALOG_CAREER_ROLES}
        goalRoleIds={goalRoleIds}
        resumeSource={resumeSource}
        customFileName={customFileName}
        pendingBinaryFileName={pendingBinaryFileName}
        resumeText={resumeText}
        includeProfileSkills={includeProfileSkills}
        selectedRoleIds={selectedRoleIds}
        liveDetectedSkillCount={liveDetectedSkills.length}
        hasUnsyncedChanges={hasUnsyncedChanges}
        isAnalyzing={isAnalyzing}
        snapshotRoles={snapshotRoles}
        analysis={analysis}
        focusGapSkill={focusGapSkill}
        atsTargetRoleId={atsTargetRoleId}
        atsJobDescription={atsJobDescription}
        hasUnsyncedAtsChanges={hasUnsyncedAtsChanges}
        isAnalyzingAts={isAnalyzingAts}
        atsSnapshotRole={atsSnapshotRole}
        atsAnalysis={atsAnalysis}
        onSelectResumeSource={handleSelectResumeSource}
        onUploadFile={handleUploadFile}
        onResumeTextChange={(text) => {
          setResumeSource('custom')
          setPendingBinaryFileName(null)
          setResumeText(text)
        }}
        onIncludeProfileSkillsChange={setIncludeProfileSkills}
        onToggleTargetRole={handleToggleTargetRole}
        onResetToGoalRoles={handleResetToGoalRoles}
        onRunAnalysis={handleRunAnalysis}
        onSelectAtsTargetRole={handleSelectAtsTargetRole}
        onAtsJobDescriptionChange={setAtsJobDescription}
        onFillAtsSampleJd={handleFillAtsSampleJd}
        onRunAtsAnalysis={handleRunAtsAnalysis}
        onFocusGapSkillChange={setFocusGapSkill}
        onSelectGapForSuggestions={handleSelectGapForSuggestions}
        onEnroll={handleEnroll}
        onInspectCourse={(course) => setInspectedCourseId(course.id)}
      />

      <CourseDetailDialog
        course={inspectedCourse}
        open={Boolean(inspectedCourse)}
        isEnrolled={
          inspectedCourse ? enrolledCourseIds.has(inspectedCourse.id) : false
        }
        uncoveredSkillKeys={uncoveredSkillKeys}
        onOpenChange={(open) => {
          if (!open) setInspectedCourseId(null)
        }}
        onEnroll={handleEnroll}
      />
    </>
  )
}
