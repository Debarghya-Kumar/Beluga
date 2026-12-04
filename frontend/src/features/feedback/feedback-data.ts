import { INITIAL_PROVIDER_COURSES } from '@/features/provider/courses/provider-courses-data'
import { loadProviderProfile } from '@/features/provider/provider-store'
import { INITIAL_STUDENT_PROFILE } from '@/features/student/profile/student-profile-data'
import { loadStudentProfile } from '@/features/student/student-store'
import type { DashboardRoleKey } from '@/routes/navigation'
import type {
  CourseStatus,
  EnlistedStudentStatus,
  ProviderCourse,
} from '@/types/provider'

export type FeedbackAuthorRole = 'student' | 'provider'

export type FeedbackTabValue =
  | 'all'
  | 'students'
  | 'providers'
  | 'mine'
  | 'pending'
  | 'reviews'
  | 'sent'

export type FeedbackCategory =
  | 'Platform & UI'
  | 'Courses & Content'
  | 'AI Assistant'
  | 'Support & Moderation'
  | 'Feature Request'
  | 'Bug Report'

export type FeedbackStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Planned'
  | 'Resolved'

export interface FeedbackEntry {
  id: string
  authorName: string
  authorRole: FeedbackAuthorRole
  category: FeedbackCategory
  targetContext: string
  rating: number
  subject: string
  message: string
  createdAt: string // YYYY-MM-DD
  status: FeedbackStatus
  upvotes: number
  upvotedByRoles: FeedbackAuthorRole[]
  adminNote?: string
  reviewedAt?: string
}

export interface ProviderCourseReviewItem {
  id: string
  courseId: string
  courseName: string
  courseStatus: CourseStatus
  studentId: string
  studentName: string
  studentRole: string
  progressPercent: number
  studentStatus: EnlistedStudentStatus
  enrolledAt: string
  rating: number
  comment: string
  providerReply?: string
}

export const FEEDBACK_CATEGORIES: ReadonlyArray<FeedbackCategory> = [
  'Platform & UI',
  'Courses & Content',
  'AI Assistant',
  'Support & Moderation',
  'Feature Request',
  'Bug Report',
]

export const FEEDBACK_STATUS_OPTIONS: ReadonlyArray<FeedbackStatus> = [
  'Submitted',
  'Under Review',
  'Planned',
  'Resolved',
]

export const FEEDBACK_RATING_LABELS: Record<number, string> = {
  1: 'Needs Work',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
}

export const FEEDBACK_STORE_UPDATED_EVENT = 'skilltrack:feedback-store-updated'

const FEEDBACK_STORAGE_KEY = 'skilltrack-shared-feedback-items-v1'
const PROVIDER_REVIEW_REPLIES_KEY =
  'skilltrack-provider-course-review-replies-v1'

function notifyFeedbackStoreUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FEEDBACK_STORE_UPDATED_EVENT))
  }
}

export function getActiveFeedbackAuthor(role: DashboardRoleKey): {
  authorRole: FeedbackAuthorRole
  authorName: string
  roleLabel: string
} {
  if (role === 'provider') {
    return {
      authorRole: 'provider',
      authorName: loadProviderProfile().name,
      roleLabel: 'Course Provider',
    }
  }
  return {
    authorRole: 'student',
    authorName: loadStudentProfile().name,
    roleLabel: 'Student',
  }
}

export function isFeedbackOwnedByRole(
  item: FeedbackEntry,
  role: FeedbackAuthorRole,
  currentAuthorName: string,
): boolean {
  return item.authorRole === role && item.authorName === currentAuthorName
}

export const INITIAL_FEEDBACK_ITEMS: FeedbackEntry[] = [
  {
    id: 'fb-1',
    authorName: INITIAL_STUDENT_PROFILE.name,
    authorRole: 'student',
    category: 'AI Assistant',
    targetContext: 'Helper AI & ATS Score',
    rating: 5,
    subject: 'ATS score breakdown and missing skill pills save a lot of prep time',
    message:
      'Having the resume skill-gap check paired directly with course suggestions and ATS matching makes it much easier to pick what to study next.',
    createdAt: '2026-12-01',
    status: 'Resolved',
    upvotes: 14,
    upvotedByRoles: ['provider'],
    adminNote: 'Marked resolved after ATS role keyword improvements shipped.',
    reviewedAt: '2026-12-01',
  },
  {
    id: 'fb-2',
    authorName: 'Apex Cloud Academy',
    authorRole: 'provider',
    category: 'Courses & Content',
    targetContext: 'Provider Courses & Video Ordering',
    rating: 5,
    subject: 'Ordered MP4 modules and study PDF uploads work cleanly together',
    message:
      'Moving video lectures up or down inside the course inspector without re-uploading files keeps curriculum updates fast for our trainers.',
    createdAt: '2026-12-01',
    status: 'Under Review',
    upvotes: 11,
    upvotedByRoles: ['student'],
  },
  {
    id: 'fb-3',
    authorName: 'Riya Kulkarni',
    authorRole: 'student',
    category: 'Feature Request',
    targetContext: 'Student Dashboard & Upcoming',
    rating: 4,
    subject: 'Add email reminders before scheduled upcoming exams',
    message:
      'The Upcoming card on Dashboard and Study Calendar are super helpful. Receiving a reminder 24 hours before an exam deadline would make it even better.',
    createdAt: '2026-11-30',
    status: 'Planned',
    upvotes: 19,
    upvotedByRoles: ['student', 'provider'],
    adminNote: 'Scheduled for upcoming notification digest milestone.',
    reviewedAt: '2026-11-30',
  },
  {
    id: 'fb-4',
    authorName: 'CraftCode Labs',
    authorRole: 'provider',
    category: 'Platform & UI',
    targetContext: 'Schedule & Alerts Sidebar',
    rating: 4,
    subject: 'Show cohort completion trends right inside provider notifications',
    message:
      'We love having the monthly schedule calendar and urgent kick/certificate alerts on the right rail. A weekly cohort summary alert would help faculty plan live labs.',
    createdAt: '2026-11-28',
    status: 'Submitted',
    upvotes: 9,
    upvotedByRoles: [],
  },
  {
    id: 'fb-5',
    authorName: 'Sneha Iyer',
    authorRole: 'student',
    category: 'Support & Moderation',
    targetContext: 'Course Replacement & Coupons',
    rating: 5,
    subject: 'Untrusted provider remedy replacement enrollment felt seamless',
    message:
      'When my previous provider lost verification, claiming a free alternative course plus the 95% certification coupon kept my learning progress on track.',
    createdAt: '2026-11-25',
    status: 'Resolved',
    upvotes: 16,
    upvotedByRoles: ['student'],
    adminNote: 'Confirmed with moderation team and student support audit.',
    reviewedAt: '2026-11-26',
  },
]

export function loadFeedbackItems(): FeedbackEntry[] {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY)
    if (!raw) return INITIAL_FEEDBACK_ITEMS
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_FEEDBACK_ITEMS
    }
    return parsed as FeedbackEntry[]
  } catch {
    return INITIAL_FEEDBACK_ITEMS
  }
}

export function saveFeedbackItems(items: FeedbackEntry[]): void {
  try {
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(items))
    notifyFeedbackStoreUpdated()
  } catch {
    // Ignore storage access errors
  }
}

export function loadProviderReviewReplies(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PROVIDER_REVIEW_REPLIES_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed as Record<string, string>
  } catch {
    return {}
  }
}

export function saveProviderReviewReplies(
  replies: Record<string, string>,
): void {
  try {
    localStorage.setItem(PROVIDER_REVIEW_REPLIES_KEY, JSON.stringify(replies))
    notifyFeedbackStoreUpdated()
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Extracts student ratings and comments strictly for a provider's own courses.
 */
export function buildProviderCourseReviews(
  courses: ProviderCourse[] = INITIAL_PROVIDER_COURSES,
  repliesByReviewId: Record<string, string> = {},
): ProviderCourseReviewItem[] {
  const reviews: ProviderCourseReviewItem[] = []
  for (const course of courses) {
    for (const student of course.students) {
      if (student.rating === null && !student.comment.trim()) continue
      const reviewId = `${course.id}:${student.id}`
      reviews.push({
        id: reviewId,
        courseId: course.id,
        courseName: course.name,
        courseStatus: course.status,
        studentId: student.profile.id,
        studentName: student.profile.name,
        studentRole: student.profile.currentRole,
        progressPercent: student.progressPercent,
        studentStatus: student.status,
        enrolledAt: student.enrolledAt,
        rating: student.rating ?? 0,
        comment: student.comment,
        providerReply: repliesByReviewId[reviewId],
      })
    }
  }
  return reviews.sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt))
}
