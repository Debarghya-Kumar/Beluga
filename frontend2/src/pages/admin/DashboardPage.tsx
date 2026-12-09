import { useEffect, useState } from 'react'

import {
  ADMIN_STORE_UPDATED_EVENT,
  loadAdminProviders,
  loadAdminStudents,
  loadKickedProviders,
  loadKickedStudents,
  loadPendingProviders,
  type AdminProviderRecord,
} from '@/features/admin/admin-data'
import { AdminOverviewSections } from '@/features/admin/dashboard/AdminOverviewSections'
import { AdminSummaryCards } from '@/features/admin/dashboard/AdminSummaryCards'
import {
  FEEDBACK_STORE_UPDATED_EVENT,
  loadFeedbackItems,
  type FeedbackEntry,
} from '@/features/feedback/feedback-data'
import { PROVIDER_STORE_UPDATED_EVENT } from '@/features/provider/provider-store'
import { STUDENT_STORE_UPDATED_EVENT } from '@/features/student/student-store'
import type {
  AdminStudentDetail,
  KickedProviderRecord,
  KickedStudentRecord,
  PendingProvider,
} from '@/types/admin'

export default function AdminDashboardPage() {
  const [pendingProviders, setPendingProviders] =
    useState<PendingProvider[]>(loadPendingProviders)
  const [providers, setProviders] =
    useState<AdminProviderRecord[]>(loadAdminProviders)
  const [students, setStudents] =
    useState<AdminStudentDetail[]>(loadAdminStudents)
  const [kickedProviders, setKickedProviders] =
    useState<KickedProviderRecord[]>(loadKickedProviders)
  const [kickedStudents, setKickedStudents] =
    useState<KickedStudentRecord[]>(loadKickedStudents)
  const [feedbackItems, setFeedbackItems] =
    useState<FeedbackEntry[]>(loadFeedbackItems)

  useEffect(() => {
    const syncStore = () => {
      setPendingProviders(loadPendingProviders())
      setProviders(loadAdminProviders())
      setStudents(loadAdminStudents())
      setKickedProviders(loadKickedProviders())
      setKickedStudents(loadKickedStudents())
      setFeedbackItems(loadFeedbackItems())
    }
    window.addEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    window.addEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
    window.addEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
    window.addEventListener(FEEDBACK_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
      window.removeEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
      window.removeEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
      window.removeEventListener(FEEDBACK_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <AdminSummaryCards
        pendingProviders={pendingProviders}
        providers={providers}
        students={students}
        kickedProviders={kickedProviders}
        kickedStudents={kickedStudents}
        feedbackItems={feedbackItems}
      />

      <AdminOverviewSections
        pendingProviders={pendingProviders}
        providers={providers}
        students={students}
        kickedProviders={kickedProviders}
        kickedStudents={kickedStudents}
        feedbackItems={feedbackItems}
      />
    </div>
  )
}
