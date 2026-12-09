import {
  ADMIN_STORE_UPDATED_EVENT,
  loadKickedProviders,
  loadPendingProviders,
  loadAdminProviders,
  type AdminProviderRecord,
} from '@/features/admin/admin-data'
import { INITIAL_PROVIDER_PROFILE } from '@/features/provider/profile/provider-profile-data'
import {
  PROVIDER_STORE_UPDATED_EVENT,
  loadProviderCourses,
  loadProviderProfile,
  loadProviderTrainers,
} from '@/features/provider/provider-store'
import type { ProviderNotificationItem } from '@/features/provider/sidebar/provider-sidebar-data'
import {
  CATALOG_COURSES,
  CATALOG_PROVIDERS,
  type CatalogCourse,
  type CatalogProvider,
} from '@/features/student/courses/student-courses-data'
import {
  STUDENT_STORE_UPDATED_EVENT,
  loadStudentEnrollments,
} from '@/features/student/student-store'
import { ROUTES } from '@/routes/route-registry'
import type { AdminTaskItem } from '@/features/admin/sidebar/admin-sidebar-data'
import type { StudentEnrollment } from '@/types/student'

export const ALL_PLATFORM_STORE_EVENTS = [
  ADMIN_STORE_UPDATED_EVENT,
  PROVIDER_STORE_UPDATED_EVENT,
  STUDENT_STORE_UPDATED_EVENT,
] as const

const TAGLINE_BY_PROVIDER_ID = new Map(
  CATALOG_PROVIDERS.map((provider) => [provider.id, provider.tagline]),
)

export function loadSyncedCatalogProviders(): CatalogProvider[] {
  const adminVerified = loadAdminProviders()
  const kickedIds = new Set(
    loadKickedProviders().map((record) => record.providerId),
  )

  const seen = new Set<string>()
  const merged: CatalogProvider[] = []

  for (const adminProvider of adminVerified) {
    if (kickedIds.has(adminProvider.id)) continue
    seen.add(adminProvider.id)
    merged.push({
      id: adminProvider.id,
      name: adminProvider.name,
      providerType: adminProvider.providerType,
      city: adminProvider.address.city,
      state: adminProvider.address.state,
      websiteUrl: adminProvider.websiteUrl,
      tagline:
        TAGLINE_BY_PROVIDER_ID.get(adminProvider.id) ??
        `${adminProvider.ownerName} - Verified ${adminProvider.providerType === 'GOVERNMENT' ? 'government' : 'private'} training partner.`,
      approved: true,
    })
  }

  for (const fallback of CATALOG_PROVIDERS) {
    if (seen.has(fallback.id) || kickedIds.has(fallback.id)) continue
    merged.push(fallback)
  }

  return merged
}

export function loadSyncedCatalogCourses(): CatalogCourse[] {
  const kickedProviders = loadKickedProviders()
  const kickedIds = new Set(kickedProviders.map((item) => item.providerId))
  const kickedNames = new Set(
    kickedProviders.map((item) => item.name.trim().toLowerCase()),
  )
  const verifiedAdminProviders = loadAdminProviders()
  const verifiedIds = new Set(verifiedAdminProviders.map((item) => item.id))

  const liveApexProfile = loadProviderProfile()
  const liveApexCourses = loadProviderCourses()

  const apexIsActive =
    verifiedIds.has(INITIAL_PROVIDER_PROFILE.id) &&
    !kickedIds.has(INITIAL_PROVIDER_PROFILE.id)

  const liveApexMapped: CatalogCourse[] = apexIsActive
    ? liveApexCourses
        .filter((course) => course.status === 'AVAILABLE')
        .map((course) => {
          const existingCatalog = CATALOG_COURSES.find(
            (c) => c.id === course.id,
          )
          return {
            id: course.id,
            name: course.name,
            description: course.description,
            providerId: liveApexProfile.id,
            providerName: liveApexProfile.name,
            level: course.level,
            durationDays: course.durationDays,
            avgRating: course.avgRating,
            enrolledCount: course.students.filter(
              (student) => student.status === 'ENLISTED',
            ).length,
            skills: course.skills,
            materialsCount: course.materials.length,
            videosCount: course.videos.length,
            status: course.status,
            syllabusHighlights:
              existingCatalog?.syllabusHighlights ??
              course.videos.slice(0, 3).map((video) => video.title),
          }
        })
    : []

  const nonApexCatalog = CATALOG_COURSES.filter((course) => {
    if (course.providerId === INITIAL_PROVIDER_PROFILE.id) return false
    if (
      kickedIds.has(course.providerId) ||
      kickedNames.has(course.providerName.trim().toLowerCase())
    ) {
      return false
    }
    return true
  })

  return [...liveApexMapped, ...nonApexCatalog]
}

export function syncStudentEnrollmentsWithModeration(
  enrollments: StudentEnrollment[] = loadStudentEnrollments(),
): StudentEnrollment[] {
  const kickedProviders = loadKickedProviders()
  const kickedByName = new Map(
    kickedProviders.map((record) => [record.name.trim().toLowerCase(), record]),
  )
  const activeProviders: AdminProviderRecord[] = loadAdminProviders()
  const activeNames = new Set(
    activeProviders.map((provider) => provider.name.trim().toLowerCase()),
  )

  return enrollments.map((item) => {
    const providerKey = item.providerName.trim().toLowerCase()
    const kickedRecord = kickedByName.get(providerKey)

    if (kickedRecord && !activeNames.has(providerKey)) {
      const alreadyClaimed = Boolean(item.remedyClaimedCourseName)
      return {
        ...item,
        providerUntrusted: true,
        remedyEligible: !alreadyClaimed,
        trustAlertMessage:
          item.trustAlertMessage ??
          `${item.providerName} is no longer a trusted provider on Beluga. Claim a free replacement course and receive a 95% off certification coupon.`,
      }
    }

    if (activeNames.has(providerKey) && item.providerUntrusted) {
      return {
        ...item,
        providerUntrusted: false,
        remedyEligible: false,
        trustAlertMessage: null,
      }
    }

    return item
  })
}

export function buildDynamicAdminQueueTasks(): AdminTaskItem[] {
  const pending = loadPendingProviders()
  const kickedProviders = loadKickedProviders()
  const tasks: AdminTaskItem[] = []

  for (const item of pending.slice(0, 2)) {
    tasks.push({
      id: `adm-dyn-pend-${item.id}`,
      title: `Review ${item.name}`,
      detail: `${item.providerType === 'GOVERNMENT' ? 'Government' : 'Private'} · ${item.address.city} · Submitted ${item.submittedAt}`,
      dueLabel: 'Pending',
      priority: 'urgent',
      completed: false,
      route: ROUTES.admin.pendingReview,
    })
  }

  for (const kicked of kickedProviders.slice(0, 1)) {
    tasks.push({
      id: `adm-dyn-kick-${kicked.providerId}`,
      title: `Audit kicked ${kicked.name} remedies`,
      detail: `Removed ${kicked.removedAt} · Verify 95% coupon and replacement eligibility`,
      dueLabel: 'Active audit',
      priority: 'normal',
      completed: false,
      route: ROUTES.admin.kicked,
    })
  }

  return tasks
}

export function buildDynamicProviderNotifications(): ProviderNotificationItem[] {
  const courses = loadProviderCourses()
  const trainers = loadProviderTrainers()
  const availableCourses = courses.filter((c) => c.status === 'AVAILABLE')

  const ratedCourses = courses.filter((c) => c.avgRating > 0)
  const avgRating =
    ratedCourses.length > 0
      ? (
          ratedCourses.reduce((sum, c) => sum + c.avgRating, 0) /
          ratedCourses.length
        ).toFixed(1)
      : '0.0'

  const notifications: ProviderNotificationItem[] = []

  const kickedEnrollment = courses
    .flatMap((course) =>
      course.students
        .filter((student) => student.status === 'KICKED')
        .map((student) => ({ course, student })),
    )[0]

  if (kickedEnrollment) {
    notifications.push({
      id: `notif-dyn-kick-${kickedEnrollment.student.id}`,
      title: 'Student Removal Audit',
      description: `${kickedEnrollment.student.profile.name} removal logged on ${kickedEnrollment.course.name}.`,
      timeAgo: kickedEnrollment.student.kickedAt ?? 'Recent',
      priority: 'urgent',
      unread: true,
      actionLabel: 'Inspect Cohort',
      route: `${ROUTES.provider.courses}?course=${kickedEnrollment.course.id}`,
    })
  }

  const topProgressEnrollment = courses
    .flatMap((course) =>
      course.students
        .filter((student) => student.status === 'ENLISTED' && student.progressPercent >= 70)
        .map((student) => ({ course, student })),
    )
    .sort((a, b) => b.student.progressPercent - a.student.progressPercent)[0]

  if (topProgressEnrollment) {
    notifications.push({
      id: `notif-dyn-cert-${topProgressEnrollment.student.id}`,
      title: 'Certificate Review Queue',
      description: `${topProgressEnrollment.student.profile.name} reached ${topProgressEnrollment.student.progressPercent}% on ${topProgressEnrollment.course.name}.`,
      timeAgo: topProgressEnrollment.student.enrolledAt,
      priority: 'important',
      unread: true,
      actionLabel: 'Open Course',
      route: `${ROUTES.provider.courses}?course=${topProgressEnrollment.course.id}`,
    })
  }

  notifications.push({
    id: 'notif-dyn-trainers-live',
    title: 'Faculty Assignment Summary',
    description: `${trainers.length} trainers mapped across ${availableCourses.length} available courses (${avgRating} avg rating).`,
    timeAgo: 'Live',
    priority: 'info',
    unread: false,
    actionLabel: 'View Trainers',
    route: ROUTES.provider.trainers,
  })

  return notifications
}
