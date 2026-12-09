import { useCallback, useEffect, useState } from 'react'

import {
  readStoredArray,
  readStoredObject,
  subscribeStore,
  writeStoredJson,
} from '@/features/shared/platform-store'
import {
  AVAILABLE_CAREER_ROLES,
  INITIAL_CERTIFICATES,
  INITIAL_COUPONS,
  INITIAL_ENROLLMENTS,
  INITIAL_PROJECTS,
  INITIAL_RESUMES,
  INITIAL_SELECTED_ROLE_IDS,
  buildInitialUpcomingItems,
  type StudentUpcomingItem,
} from '@/features/student/dashboard/student-dashboard-data'
import { INITIAL_STUDENT_PROFILE } from '@/features/student/profile/student-profile-data'
import {
  browserStorageAdapter,
  type StorageAdapter,
} from '@/lib/storage-adapter'
import type { CareerRole } from '@/types/common'
import type {
  StudentCertificate,
  StudentCoupon,
  StudentEnrollment,
  StudentProfile,
  StudentProject,
  StudentResume,
} from '@/types/student'

export const STUDENT_STORE_UPDATED_EVENT = 'beluga:student-store-updated'

const STUDENT_PROFILE_KEY = 'beluga-student-profile-v1'
const STUDENT_ENROLLMENTS_KEY = 'beluga-student-enrollments-v1'
const STUDENT_COUPONS_KEY = 'beluga-student-coupons-v1'
const STUDENT_PROJECTS_KEY = 'beluga-student-projects-v1'
const STUDENT_RESUMES_KEY = 'beluga-student-resumes-v1'
const STUDENT_UPCOMING_KEY = 'beluga-student-upcoming-v1'
const CERTIFICATES_STORAGE_KEY = 'beluga-student-certificates'
const GOAL_ROLES_STORAGE_KEY = 'beluga-student-roles'

const VALID_ROLE_IDS = new Set(AVAILABLE_CAREER_ROLES.map((role) => role.id))

export function loadStudentProfile(
  storage: StorageAdapter = browserStorageAdapter,
): StudentProfile {
  return readStoredObject(STUDENT_PROFILE_KEY, INITIAL_STUDENT_PROFILE, storage)
}

export function saveStudentProfile(
  profile: StudentProfile,
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    STUDENT_PROFILE_KEY,
    profile,
    STUDENT_STORE_UPDATED_EVENT,
    storage,
  )
}

export function loadStudentEnrollments(
  storage: StorageAdapter = browserStorageAdapter,
): StudentEnrollment[] {
  return readStoredArray(STUDENT_ENROLLMENTS_KEY, INITIAL_ENROLLMENTS, {
    storage,
  })
}

export function saveStudentEnrollments(
  items: StudentEnrollment[],
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    STUDENT_ENROLLMENTS_KEY,
    items,
    STUDENT_STORE_UPDATED_EVENT,
    storage,
  )
}

export function loadStudentCoupons(
  storage: StorageAdapter = browserStorageAdapter,
): StudentCoupon[] {
  return readStoredArray(STUDENT_COUPONS_KEY, INITIAL_COUPONS, { storage })
}

export function saveStudentCoupons(
  items: StudentCoupon[],
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    STUDENT_COUPONS_KEY,
    items,
    STUDENT_STORE_UPDATED_EVENT,
    storage,
  )
}

export function loadStudentProjects(
  storage: StorageAdapter = browserStorageAdapter,
): StudentProject[] {
  return readStoredArray(STUDENT_PROJECTS_KEY, INITIAL_PROJECTS, { storage })
}

export function saveStudentProjects(
  items: StudentProject[],
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    STUDENT_PROJECTS_KEY,
    items,
    STUDENT_STORE_UPDATED_EVENT,
    storage,
  )
}

export function loadStudentResumes(
  storage: StorageAdapter = browserStorageAdapter,
): StudentResume[] {
  return readStoredArray(STUDENT_RESUMES_KEY, INITIAL_RESUMES, { storage })
}

export function saveStudentResumes(
  items: StudentResume[],
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    STUDENT_RESUMES_KEY,
    items,
    STUDENT_STORE_UPDATED_EVENT,
    storage,
  )
}

export function loadStudentUpcomingItems(
  storage: StorageAdapter = browserStorageAdapter,
): StudentUpcomingItem[] {
  return readStoredArray(STUDENT_UPCOMING_KEY, buildInitialUpcomingItems(), {
    storage,
  })
}

export function saveStudentUpcomingItems(
  items: StudentUpcomingItem[],
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    STUDENT_UPCOMING_KEY,
    items,
    STUDENT_STORE_UPDATED_EVENT,
    storage,
  )
}

function isValidCertificate(item: unknown): item is StudentCertificate {
  if (!item || typeof item !== 'object') return false
  const record = item as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.title === 'string' &&
    typeof record.issuer === 'string' &&
    (record.source === 'COURSE' || record.source === 'EXTERNAL') &&
    typeof record.issuedAt === 'string' &&
    typeof record.credentialUrl === 'string'
  )
}

export function loadStudentCertificates(
  storage: StorageAdapter = browserStorageAdapter,
): StudentCertificate[] {
  return readStoredArray(CERTIFICATES_STORAGE_KEY, INITIAL_CERTIFICATES, {
    storage,
    filter: isValidCertificate,
  })
}

export function saveStudentCertificates(
  items: StudentCertificate[],
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    CERTIFICATES_STORAGE_KEY,
    items,
    STUDENT_STORE_UPDATED_EVENT,
    storage,
  )
}

export function loadStudentGoalRoleIds(
  storage: StorageAdapter = browserStorageAdapter,
): string[] {
  return readStoredArray(GOAL_ROLES_STORAGE_KEY, INITIAL_SELECTED_ROLE_IDS, {
    storage,
    filter: (item): item is string =>
      typeof item === 'string' && VALID_ROLE_IDS.has(item),
  })
}

export function saveStudentGoalRoleIds(
  roleIds: string[],
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    GOAL_ROLES_STORAGE_KEY,
    roleIds,
    STUDENT_STORE_UPDATED_EVENT,
    storage,
  )
}

export function useStudentCertificates() {
  const [certificates, setCertificates] = useState<StudentCertificate[]>(() =>
    loadStudentCertificates(),
  )

  useEffect(() => {
    return subscribeStore(STUDENT_STORE_UPDATED_EVENT, () => {
      setCertificates(loadStudentCertificates())
    })
  }, [])

  const addCertificate = useCallback(
    (cert: Omit<StudentCertificate, 'id' | 'source'>): StudentCertificate => {
      const next: StudentCertificate = {
        ...cert,
        id: `cert-${Date.now()}`,
        source: 'EXTERNAL',
      }
      const updated = [next, ...loadStudentCertificates()]
      saveStudentCertificates(updated)
      setCertificates(updated)
      return next
    },
    [],
  )

  const updateCertificate = useCallback(
    (id: string, patch: Omit<StudentCertificate, 'id' | 'source'>) => {
      const updated = loadStudentCertificates().map((item) =>
        item.id === id && item.source === 'EXTERNAL'
          ? { ...item, ...patch }
          : item,
      )
      saveStudentCertificates(updated)
      setCertificates(updated)
    },
    [],
  )

  const removeCertificate = useCallback((id: string) => {
    const updated = loadStudentCertificates().filter(
      (item) => !(item.id === id && item.source === 'EXTERNAL'),
    )
    saveStudentCertificates(updated)
    setCertificates(updated)
  }, [])

  return {
    certificates,
    addCertificate,
    updateCertificate,
    removeCertificate,
  }
}

export function useStudentGoalRoles() {
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(() =>
    loadStudentGoalRoleIds(),
  )

  useEffect(() => {
    return subscribeStore(STUDENT_STORE_UPDATED_EVENT, () => {
      setSelectedRoleIds(loadStudentGoalRoleIds())
    })
  }, [])

  const addGoalRole = useCallback((roleId: string) => {
    const current = loadStudentGoalRoleIds()
    if (current.includes(roleId) || !VALID_ROLE_IDS.has(roleId)) return
    const next = [...current, roleId]
    saveStudentGoalRoleIds(next)
    setSelectedRoleIds(next)
  }, [])

  const removeGoalRole = useCallback((roleId: string) => {
    const current = loadStudentGoalRoleIds()
    if (!current.includes(roleId)) return
    const next = current.filter((id) => id !== roleId)
    saveStudentGoalRoleIds(next)
    setSelectedRoleIds(next)
  }, [])

  return {
    selectedRoleIds,
    addGoalRole,
    removeGoalRole,
  }
}

export interface RoleSkillStat {
  role: CareerRole
  complied: string[]
  left: string[]
  percent: number
}

export interface OverallSkillStats {
  totalUnique: number
  coveredUnique: number
  scorePercent: number
  perRole: RoleSkillStat[]
}

export function computeSkillStats(
  selectedRoles: CareerRole[],
  coveredSkills: string[],
): OverallSkillStats {
  const coveredSet = new Set(coveredSkills.map((s) => s.toLowerCase()))
  const allRoleSkills = new Map<string, string>()

  const perRole: RoleSkillStat[] = selectedRoles.map((role) => {
    const complied: string[] = []
    const left: string[] = []

    for (const skill of role.requiredSkills) {
      const key = skill.toLowerCase()
      if (!allRoleSkills.has(key)) {
        allRoleSkills.set(key, skill)
      }
      if (coveredSet.has(key)) {
        complied.push(skill)
      } else {
        left.push(skill)
      }
    }

    const total = role.requiredSkills.length
    const percent = total > 0 ? Math.round((complied.length / total) * 100) : 0

    return { role, complied, left, percent }
  })

  let coveredUnique = 0
  for (const key of allRoleSkills.keys()) {
    if (coveredSet.has(key)) {
      coveredUnique += 1
    }
  }

  const totalUnique = allRoleSkills.size
  const scorePercent =
    totalUnique > 0 ? Math.round((coveredUnique / totalUnique) * 100) : 0

  return {
    totalUnique,
    coveredUnique,
    scorePercent,
    perRole,
  }
}
