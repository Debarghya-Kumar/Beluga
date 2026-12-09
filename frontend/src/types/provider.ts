import type { Address, ProviderType } from './common'
import type { StudentProfile } from './student'

export type CourseStatus =
  | 'AVAILABLE'
  | 'DISCONTINUED'
  | 'SUSPENDED_UNTRUSTED_PROVIDER'

export type CourseDifficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export type EnlistedStudentStatus = 'ENLISTED' | 'KICKED'

export interface ProviderProfile {
  id: string
  name: string
  ownerName: string
  providerType: ProviderType
  primaryPhone: string
  secondaryPhone: string | null
  websiteUrl: string
  address: Address
}

export interface CourseVideo {
  id: string
  title: string
  orderIndex: number
  fileName: string
  videoUrl: string
  sizeBytes: number
  durationLabel?: string
}

export interface CourseMaterial {
  id: string
  title: string
  fileName: string
  fileUrl: string
  sizeBytes: number
}

export interface EnlistedStudentRecord {
  id: string
  profile: StudentProfile
  enrolledAt: string
  progressPercent: number
  rating: number | null
  comment: string
  status: EnlistedStudentStatus
  kickReason: string | null
  kickedAt: string | null
}

export interface ProviderCourse {
  id: string
  name: string
  description: string
  level: CourseDifficulty
  durationDays: number
  avgRating: number
  status: CourseStatus
  skills: string[]
  certificatePdfUrl: string | null
  certificateFileName: string | null
  certificateSizeBytes: number | null
  materials: CourseMaterial[]
  videos: CourseVideo[]
  students: EnlistedStudentRecord[]
}

export interface Trainer {
  id: string
  name: string
  qualifications: string
  primaryPhone: string
  secondaryPhone: string | null
  address: Address
  courseIds: string[]
  avgRating: number
}
