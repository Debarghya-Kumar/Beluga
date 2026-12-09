import { useEffect, useMemo, useState } from 'react'

import {
  PROVIDER_STORE_UPDATED_EVENT,
  loadProviderCourses,
} from '@/features/provider/provider-store'
import { ProviderAllRolesSection } from '@/features/provider/roles/ProviderAllRolesSection'
import { ProviderRoleDetailDialog } from '@/features/provider/roles/ProviderRoleDetailDialog'
import { ProviderRolesSummaryCards } from '@/features/provider/roles/ProviderRolesSummaryCards'
import { evaluateRolesForProvider } from '@/features/provider/roles/provider-roles-data'
import { CATALOG_CAREER_ROLES } from '@/features/student/roles/student-roles-data'
import type { ProviderCourse } from '@/types/provider'

export default function ProviderAllRolesPage() {
  const [courses, setCourses] = useState<ProviderCourse[]>(loadProviderCourses)

  useEffect(() => {
    const syncStore = () => {
      setCourses(loadProviderCourses())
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
  const [inspectedRoleId, setInspectedRoleId] = useState<string | null>(null)

  const inspectedEntry = useMemo(
    () =>
      evaluatedRoles.find((entry) => entry.role.id === inspectedRoleId) ?? null,
    [evaluatedRoles, inspectedRoleId],
  )

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <ProviderRolesSummaryCards evaluatedRoles={evaluatedRoles} />

      <ProviderAllRolesSection
        evaluatedRoles={evaluatedRoles}
        onInspectRole={(entry) => setInspectedRoleId(entry.role.id)}
      />

      <ProviderRoleDetailDialog
        entry={inspectedEntry}
        open={inspectedEntry !== null}
        onOpenChange={(open) => {
          if (!open) setInspectedRoleId(null)
        }}
      />
    </div>
  )
}
