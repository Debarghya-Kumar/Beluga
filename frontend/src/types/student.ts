import type { Address, CareerRole, QualificationLevel } from './common'

export type StudentEnrollmentStatus = 'COMPLETED' | 'IN_PROGRESS' | 'KICKED'

export interface StudentEducationEntry {
  id: string
  qualification: QualificationLevel
  institution: string
  fieldOfStudy: string
  startYear: string
  endYear: string
  gradeOrPercentage: string | null
}

export interface StudentProfile {
  id: string
  name: string
  dateOfBirth: string
  lastQualification: QualificationLevel
  educations: StudentEducationEntry[]
  primaryPhone: string
  secondaryPhone: string | null
  employmentStatus: string
  employer: string | null
  currentRole: string
  presentAddress: Address
  permanentAddress: Address
  sameAsPresentAddress: boolean
}

export interface StudentEnrollment {
  id: string
  courseId: string
  courseName: string
  providerName: string
  status: StudentEnrollmentStatus
  progressPercent: number
  lastWatchedVideoId: string | null
  lastWatchedVideoTitle: string | null
  certificateId: string | null
  certificateUrl: string | null
  kickReason: string | null
  rejoinRequested: boolean
  providerUntrusted: boolean
  trustAlertMessage: string | null
  remedyEligible: boolean
  remedyClaimedCourseName: string | null
  isFreeReplacement?: boolean
}

export interface StudentCertificate {
  id: string
  title: string
  issuer: string
  source: 'COURSE' | 'EXTERNAL'
  issuedAt: string
  credentialUrl: string
  courseId?: string
}

export interface StudentProject {
  id: string
  title: string
  description: string
  repoUrl: string
  skills: string[]
}

export interface StudentResume {
  id: string
  label: string
  fileName: string
  targetRole: string
  uploadedAt: string
  isPrimary: boolean
}

export interface StudentCoupon {
  id: string
  code: string
  discountPercent: number
  status: 'ACTIVE' | 'USED' | 'EXPIRED'
  expiresAt: string
  sourceCourseName: string
}

export interface AlternativeCourseOffer {
  id: string
  courseName: string
  providerName: string
  matchedSkills: string[]
  durationDays: number
}

export interface StudentSkillEvaluation {
  coveredSkills: string[]
  roleCatalog: CareerRole[]
}
