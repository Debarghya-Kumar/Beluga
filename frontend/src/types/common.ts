export type UserRole = 'STUDENT' | 'COURSE_PROVIDER' | 'ADMIN'

export type QualificationLevel =
  | '10th'
  | '12th'
  | 'undergrad'
  | 'post-grad'
  | 'phd'

export type ProviderType = 'PRIVATE' | 'GOVERNMENT'

export type AccountStatus = 'ACTIVE' | 'PENDING_REVIEW' | 'REJECTED' | 'KICKED'

export interface Address {
  addressLine: string
  city: string
  district: string
  state: string
  pincode: string
}

export interface CareerRole {
  id: string
  title: string
  requiredSkills: string[]
  payLpa: number
  experienceYears: number
}

export interface PaginatedResponse<T> {
  items: T[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}
