import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import {
  ADMIN_STORE_UPDATED_EVENT,
  INITIAL_ADMIN_PROVIDERS,
  loadAdminProviders,
  loadKickedProviders,
  saveAdminProviders,
  saveKickedProviders,
  type AdminProviderRecord,
} from '@/features/admin/admin-data'
import {
  AdminProviderDetailDialog,
  KickAdminProviderDialog,
} from '@/features/admin/providers/AdminProviderDialogs'
import { AdminProvidersSection } from '@/features/admin/providers/AdminProvidersSection'
import { AdminProvidersSummaryCards } from '@/features/admin/providers/AdminProvidersSummaryCards'
import { PROVIDER_STORE_UPDATED_EVENT } from '@/features/provider/provider-store'
import { toDateKey } from '@/lib/calendar'
import type { KickedProviderRecord } from '@/types/admin'

export default function AdminCourseProvidersPage() {
  const [providers, setProviders] =
    useState<AdminProviderRecord[]>(loadAdminProviders)
  const [kickedProviders, setKickedProviders] =
    useState<KickedProviderRecord[]>(loadKickedProviders)

  const [inspectTarget, setInspectTarget] =
    useState<AdminProviderRecord | null>(null)
  const [kickTarget, setKickTarget] = useState<AdminProviderRecord | null>(null)

  useEffect(() => {
    const syncStore = () => {
      setProviders(loadAdminProviders())
      setKickedProviders(loadKickedProviders())
    }
    window.addEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    window.addEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
      window.removeEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const handleConfirmKick = (provider: AdminProviderRecord, reason: string) => {
    const todayKey = toDateKey(new Date())
    const nextProviders = providers.filter((item) => item.id !== provider.id)

    const kickedEntry: KickedProviderRecord = {
      providerId: provider.id,
      name: provider.name,
      ownerName: provider.ownerName,
      removedAt: todayKey,
      removedByAdminId: 'ADM-2026-0001',
      reason,
      providerSnapshot: provider,
    }
    const nextKicked = [
      kickedEntry,
      ...kickedProviders.filter((item) => item.providerId !== provider.id),
    ]

    setProviders(nextProviders)
    saveAdminProviders(nextProviders)
    setKickedProviders(nextKicked)
    saveKickedProviders(nextKicked)

    toast.warning(
      `Kicked ${provider.name}. Active courses are suspended and learner remedies unlocked.`,
    )
  }

  const handleRestoreDemoProviders = () => {
    const kickedIds = new Set(kickedProviders.map((item) => item.providerId))
    const unblocked = INITIAL_ADMIN_PROVIDERS.filter(
      (item) => !kickedIds.has(item.id),
    )

    if (unblocked.length > 0) {
      setProviders(unblocked)
      saveAdminProviders(unblocked)
      toast.success('Restored available sample course providers.')
      return
    }

    const demoIds = new Set(INITIAL_ADMIN_PROVIDERS.map((item) => item.id))
    const nextKicked = kickedProviders.filter(
      (item) => !demoIds.has(item.providerId),
    )
    setProviders(INITIAL_ADMIN_PROVIDERS)
    saveAdminProviders(INITIAL_ADMIN_PROVIDERS)
    setKickedProviders(nextKicked)
    saveKickedProviders(nextKicked)
    toast.success('Restored sample course providers directory.')
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <AdminProvidersSummaryCards
        providers={providers}
        kickedProviders={kickedProviders}
      />

      <AdminProvidersSection
        providers={providers}
        onInspectProvider={(provider) => setInspectTarget(provider)}
        onKickProvider={(provider) => setKickTarget(provider)}
        onRestoreDemoProviders={handleRestoreDemoProviders}
      />

      <AdminProviderDetailDialog
        provider={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => {
          if (!open) setInspectTarget(null)
        }}
        onRequestKick={(provider) => setKickTarget(provider)}
      />

      <KickAdminProviderDialog
        provider={kickTarget}
        open={Boolean(kickTarget)}
        onOpenChange={(open) => {
          if (!open) setKickTarget(null)
        }}
        onConfirmKick={handleConfirmKick}
      />
    </div>
  )
}
