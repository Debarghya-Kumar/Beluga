import {
  INITIAL_COUPONS,
  INITIAL_ENROLLMENTS,
  INITIAL_PROJECTS,
  INITIAL_RESUMES,
  buildInitialUpcomingItems,
  type StudentUpcomingItem,
} from '@/features/student/dashboard/student-dashboard-data'
import { INITIAL_STUDENT_PROFILE } from '@/features/student/profile/student-profile-data'
import type {
  StudentCoupon,
  StudentEnrollment,
  StudentProfile,
  StudentProject,
  StudentResume,
} from '@/types/student'

export const STUDENT_STORE_UPDATED_EVENT = 'skilltrack:student-store-updated'

const STUDENT_PROFILE_KEY = 'skilltrack-student-profile-v1'
const STUDENT_ENROLLMENTS_KEY = 'skilltrack-student-enrollments-v1'
const STUDENT_COUPONS_KEY = 'skilltrack-student-coupons-v1'
const STUDENT_PROJECTS_KEY = 'skilltrack-student-projects-v1'
const STUDENT_RESUMES_KEY = 'skilltrack-student-resumes-v1'
const STUDENT_UPCOMING_KEY = 'skilltrack-student-upcoming-v1'

function notifyStudentStoreUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STUDENT_STORE_UPDATED_EVENT))
  }
}

function readStoredValue<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeStoredValue<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    notifyStudentStoreUpdated()
  } catch {
    // Ignore storage access errors
  }
}

export function loadStudentProfile(): StudentProfile {
  const parsed = readStoredValue<unknown>(
    STUDENT_PROFILE_KEY,
    INITIAL_STUDENT_PROFILE,
  )
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return INITIAL_STUDENT_PROFILE
  }
  return parsed as StudentProfile
}

export function saveStudentProfile(profile: StudentProfile): void {
  writeStoredValue(STUDENT_PROFILE_KEY, profile)
}

export function loadStudentEnrollments(): StudentEnrollment[] {
  const parsed = readStoredValue<unknown>(
    STUDENT_ENROLLMENTS_KEY,
    INITIAL_ENROLLMENTS,
  )
  return Array.isArray(parsed)
    ? (parsed as StudentEnrollment[])
    : INITIAL_ENROLLMENTS
}

export function saveStudentEnrollments(items: StudentEnrollment[]): void {
  writeStoredValue(STUDENT_ENROLLMENTS_KEY, items)
}

export function loadStudentCoupons(): StudentCoupon[] {
  const parsed = readStoredValue<unknown>(STUDENT_COUPONS_KEY, INITIAL_COUPONS)
  return Array.isArray(parsed) ? (parsed as StudentCoupon[]) : INITIAL_COUPONS
}

export function saveStudentCoupons(items: StudentCoupon[]): void {
  writeStoredValue(STUDENT_COUPONS_KEY, items)
}

export function loadStudentProjects(): StudentProject[] {
  const parsed = readStoredValue<unknown>(
    STUDENT_PROJECTS_KEY,
    INITIAL_PROJECTS,
  )
  return Array.isArray(parsed) ? (parsed as StudentProject[]) : INITIAL_PROJECTS
}

export function saveStudentProjects(items: StudentProject[]): void {
  writeStoredValue(STUDENT_PROJECTS_KEY, items)
}

export function loadStudentResumes(): StudentResume[] {
  const parsed = readStoredValue<unknown>(STUDENT_RESUMES_KEY, INITIAL_RESUMES)
  return Array.isArray(parsed) ? (parsed as StudentResume[]) : INITIAL_RESUMES
}

export function saveStudentResumes(items: StudentResume[]): void {
  writeStoredValue(STUDENT_RESUMES_KEY, items)
}

export function loadStudentUpcomingItems(): StudentUpcomingItem[] {
  const fallback = buildInitialUpcomingItems()
  const parsed = readStoredValue<unknown>(STUDENT_UPCOMING_KEY, fallback)
  return Array.isArray(parsed) ? (parsed as StudentUpcomingItem[]) : fallback
}

export function saveStudentUpcomingItems(items: StudentUpcomingItem[]): void {
  writeStoredValue(STUDENT_UPCOMING_KEY, items)
}
