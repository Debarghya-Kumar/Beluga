import { useEffect, useMemo, useState } from 'react'

import { ProviderDashboardSummaryCards } from '@/features/provider/dashboard/ProviderDashboardSummaryCards'
import { ProviderOverviewSections } from '@/features/provider/dashboard/ProviderOverviewSections'
import {
  PROVIDER_STORE_UPDATED_EVENT,
  loadProviderCourses,
  loadProviderTrainers,
} from '@/features/provider/provider-store'
import { evaluateRolesForProvider } from '@/features/provider/roles/provider-roles-data'
import { CATALOG_CAREER_ROLES } from '@/features/student/roles/student-roles-data'
import type { ProviderCourse, Trainer } from '@/types/provider'

export default function ProviderDashboardPage() {
  const [courses, setCourses] = useState<ProviderCourse[]>(loadProviderCourses)
  const [trainers, setTrainers] = useState<Trainer[]>(loadProviderTrainers)

  useEffect(() => {
    const syncStore = () => {
      setCourses(loadProviderCourses())
      setTrainers(loadProviderTrainers())
    }
    window.addEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const evaluatedRoles = useMemo(
    () => evaluateRolesForProvider(CATALOG_CAREER_ROLES, courses),
    [courses],
  )

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <ProviderDashboardSummaryCards
        courses={courses}
        trainers={trainers}
        evaluatedRoles={evaluatedRoles}
      />

      <ProviderOverviewSections
        courses={courses}
        trainers={trainers}
        evaluatedRoles={evaluatedRoles}
      />
    </div>
  )
}
