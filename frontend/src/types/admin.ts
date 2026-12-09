import type {
  CourseDifficulty,
  CourseStatus,
  ProviderProfile,
} from './provider'
import type { StudentEnrollment, StudentProfile } from './student'

export interface PendingProvider extends ProviderProfile {
  submittedAt: string
}

export type PendingReviewOutcome = 'APPROVED' | 'REJECTED'

export interface PendingReviewDecisionRecord {
  provider: PendingProvider
  outcome: PendingReviewOutcome
  reason: string | null
  reviewedAt: string
}

export interface AdminProviderSnapshot extends ProviderProfile {
  runningCoursesCount: number
  discontinuedCoursesCount: number
  avgRating: number
  enlistedStudentsCount: number
  joinedAt: string
}

export interface AdminProviderCourseItem {
  id: string
  name: string
  description: string
  level: CourseDifficulty
  durationDays: number
  avgRating: number
  status: CourseStatus
  enlistedCount: number
  skills: string[]
}

export interface KickedProviderRecord {
  providerId: string
  name: string
  ownerName: string
  removedAt: string
  removedByAdminId?: string
  reason: string
  providerSnapshot?: AdminProviderSnapshot
}

export interface KickedStudentRecord {
  studentId: string
  name: string
  removedAt: string
  removedByAdminId?: string
  reason: string
  studentSnapshot?: AdminStudentDetail
}

export interface AdminStudentDetail extends StudentProfile {
  createdAt: string
  updatedAt: string
  enrollments: StudentEnrollment[]
}
