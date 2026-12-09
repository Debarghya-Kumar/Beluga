import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { MobilePageTabs } from '@/components/shared/MobilePageTabs'
import { Tabs } from '@/components/ui/tabs'
import {
  ADMIN_STORE_UPDATED_EVENT,
  INITIAL_KICKED_PROVIDERS,
  INITIAL_KICKED_STUDENTS,
  loadAdminProviders,
  loadAdminStudents,
  loadKickedProviders,
  loadKickedStudents,
  saveAdminProviders,
  saveAdminStudents,
  saveKickedProviders,
  saveKickedStudents,
  toRestoredProviderRecord,
  toRestoredStudentRecord,
} from '@/features/admin/admin-data'
import {
  KickedRecordDetailDialog,
  RestoreKickedDialog,
  type UnifiedKickedEntry,
} from '@/features/admin/kicked/AdminKickedDialogs'
import {
  AdminKickedSection,
  type KickedTabValue,
} from '@/features/admin/kicked/AdminKickedSection'
import { AdminKickedSummaryCards } from '@/features/admin/kicked/AdminKickedSummaryCards'
import { useHeaderTabCounts } from '@/hooks/useHeaderTabCounts'
import { toDateKey } from '@/lib/calendar'
import type { KickedProviderRecord, KickedStudentRecord } from '@/types/admin'

function resolveKickedTab(rawTab: string | null): KickedTabValue {
  if (rawTab === 'providers' || rawTab === 'students') return rawTab
  return 'all'
}

export default function AdminKickedPage() {
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolveKickedTab(searchParams.get('tab'))

  const [kickedProviders, setKickedProviders] =
    useState<KickedProviderRecord[]>(loadKickedProviders)
  const [kickedStudents, setKickedStudents] =
    useState<KickedStudentRecord[]>(loadKickedStudents)

  const [inspectTarget, setInspectTarget] = useState<UnifiedKickedEntry | null>(
    null,
  )
  const [restoreTarget, setRestoreTarget] = useState<UnifiedKickedEntry | null>(
    null,
  )

  useEffect(() => {
    const syncStore = () => {
      setKickedProviders(loadKickedProviders())
      setKickedStudents(loadKickedStudents())
    }
    window.addEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const tabCounts = useMemo(
    () => ({
      all: kickedProviders.length + kickedStudents.length,
      providers: kickedProviders.length,
      students: kickedStudents.length,
    }),
    [kickedProviders.length, kickedStudents.length],
  )

  useHeaderTabCounts(pathname, tabCounts, { tone: 'neutral' })

  const unifiedEntries = useMemo<UnifiedKickedEntry[]>(
    () => [
      ...kickedProviders.map((item) => ({
        kind: 'provider' as const,
        id: item.providerId,
        name: item.name,
        subline: `Owner: ${item.ownerName}`,
        removedAt: item.removedAt,
        removedByAdminId: item.removedByAdminId,
        reason: item.reason,
        raw: item,
      })),
      ...kickedStudents.map((item) => ({
        kind: 'student' as const,
        id: item.studentId,
        name: item.name,
        subline: item.studentSnapshot
          ? `${item.studentSnapshot.currentRole} · ${item.studentSnapshot.presentAddress.city}`
          : 'Learner account',
        removedAt: item.removedAt,
        removedByAdminId: item.removedByAdminId,
        reason: item.reason,
        raw: item,
      })),
    ],
    [kickedProviders, kickedStudents],
  )

  const switchTab = (tab: KickedTabValue) => {
    setSearchParams({ tab }, { replace: true })
  }

  const handleConfirmRestore = (entry: UnifiedKickedEntry) => {
    if (entry.kind === 'provider') {
      const nextKicked = kickedProviders.filter(
        (item) => item.providerId !== entry.id,
      )
      const activeProviders = loadAdminProviders()
      const alreadyActive = activeProviders.some((p) => p.id === entry.id)
      if (!alreadyActive) {
        saveAdminProviders([
          toRestoredProviderRecord(entry.raw),
          ...activeProviders,
        ])
      }
      setKickedProviders(nextKicked)
      saveKickedProviders(nextKicked)
      toast.success(
        `Restored ${entry.name} to verified Course Providers.`,
      )
      return
    }

    const todayKey = toDateKey(new Date())
    const nextKicked = kickedStudents.filter(
      (item) => item.studentId !== entry.id,
    )
    const activeStudents = loadAdminStudents()
    const alreadyActive = activeStudents.some((s) => s.id === entry.id)
    if (!alreadyActive) {
      saveAdminStudents([
        toRestoredStudentRecord(entry.raw, todayKey),
        ...activeStudents,
      ])
    }
    setKickedStudents(nextKicked)
    saveKickedStudents(nextKicked)
    toast.success(`Restored ${entry.name} to active Students.`)
  }

  const handleRestoreDemoArchive = () => {
    const activeProviderIds = new Set(loadAdminProviders().map((p) => p.id))
    const activeStudentIds = new Set(loadAdminStudents().map((s) => s.id))

    const demoProviders = INITIAL_KICKED_PROVIDERS.filter(
      (item) => !activeProviderIds.has(item.providerId),
    )
    const demoStudents = INITIAL_KICKED_STUDENTS.filter(
      (item) => !activeStudentIds.has(item.studentId),
    )

    const nextProviders =
      demoProviders.length > 0 ? demoProviders : INITIAL_KICKED_PROVIDERS
    const nextStudents =
      demoStudents.length > 0 ? demoStudents : INITIAL_KICKED_STUDENTS

    setKickedProviders(nextProviders)
    saveKickedProviders(nextProviders)
    setKickedStudents(nextStudents)
    saveKickedStudents(nextStudents)
    toast.success('Restored sample kicked moderation archive.')
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <AdminKickedSummaryCards
        kickedProviders={kickedProviders}
        kickedStudents={kickedStudents}
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            switchTab(resolveKickedTab(value))
          }
        }}
        className="flex flex-col gap-4"
      >
        <MobilePageTabs pathname={pathname} />

        <AdminKickedSection
          entries={unifiedEntries}
          activeTab={activeTab}
          onInspect={(entry) => setInspectTarget(entry)}
          onRestore={(entry) => setRestoreTarget(entry)}
          onRestoreDemoArchive={handleRestoreDemoArchive}
        />
      </Tabs>

      <KickedRecordDetailDialog
        entry={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => {
          if (!open) setInspectTarget(null)
        }}
        onRequestRestore={(entry) => setRestoreTarget(entry)}
      />

      <RestoreKickedDialog
        entry={restoreTarget}
        open={Boolean(restoreTarget)}
        onOpenChange={(open) => {
          if (!open) setRestoreTarget(null)
        }}
        onConfirmRestore={handleConfirmRestore}
      />
    </div>
  )
}
