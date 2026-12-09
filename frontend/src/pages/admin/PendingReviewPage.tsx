import { useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { MobilePageTabs } from '@/components/shared/MobilePageTabs'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import {
  INITIAL_PENDING_PROVIDERS,
  loadAdminProviders,
  loadPendingProviders,
  loadPendingReviewDecisions,
  saveAdminProviders,
  savePendingProviders,
  savePendingReviewDecisions,
  toAdminProviderRecord,
} from '@/features/admin/admin-data'
import { PendingProvidersSection } from '@/features/admin/pending-review/PendingProvidersSection'
import {
  PendingProviderDetailDialog,
  RejectPendingProviderDialog,
} from '@/features/admin/pending-review/PendingReviewDialogs'
import { PendingReviewHistorySection } from '@/features/admin/pending-review/PendingReviewHistorySection'
import { PendingReviewSummaryCards } from '@/features/admin/pending-review/PendingReviewSummaryCards'
import { useHeaderTabCounts } from '@/hooks/useHeaderTabCounts'
import { toDateKey } from '@/lib/calendar'
import type {
  PendingProvider,
  PendingReviewDecisionRecord,
} from '@/types/admin'

type PendingReviewTab = 'queue' | 'history'

function resolvePendingReviewTab(rawTab: string | null): PendingReviewTab {
  return rawTab === 'history' ? 'history' : 'queue'
}

export default function AdminPendingReviewPage() {
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolvePendingReviewTab(searchParams.get('tab'))

  const [pendingProviders, setPendingProviders] = useState<PendingProvider[]>(
    loadPendingProviders,
  )
  const [decisions, setDecisions] = useState<PendingReviewDecisionRecord[]>(
    loadPendingReviewDecisions,
  )

  const [inspectedTarget, setInspectedTarget] = useState<{
    provider: PendingProvider
    decision: PendingReviewDecisionRecord | null
  } | null>(null)
  const [rejectTarget, setRejectTarget] = useState<PendingProvider | null>(null)

  const tabCounts = useMemo(
    () => ({
      queue: pendingProviders.length,
      history: decisions.length,
    }),
    [decisions.length, pendingProviders.length],
  )

  useHeaderTabCounts(pathname, tabCounts, { tone: 'neutral' })

  const switchTab = (tab: PendingReviewTab) => {
    setSearchParams({ tab }, { replace: true })
  }

  const updatePendingAndDecisions = (
    nextPending: PendingProvider[],
    nextDecisions: PendingReviewDecisionRecord[],
  ) => {
    setPendingProviders(nextPending)
    savePendingProviders(nextPending)
    setDecisions(nextDecisions)
    savePendingReviewDecisions(nextDecisions)
  }

  const handleApproveProvider = (provider: PendingProvider) => {
    const todayKey = toDateKey(new Date())

    const nextPending = pendingProviders.filter(
      (item) => item.id !== provider.id,
    )
    const nextDecision: PendingReviewDecisionRecord = {
      provider,
      outcome: 'APPROVED',
      reason: null,
      reviewedAt: todayKey,
    }
    const nextDecisions = [nextDecision, ...decisions]

    const existingVerified = loadAdminProviders()
    const alreadyExists = existingVerified.some(
      (item) => item.id === provider.id,
    )
    if (!alreadyExists) {
      saveAdminProviders([
        toAdminProviderRecord(provider, todayKey),
        ...existingVerified,
      ])
    }

    updatePendingAndDecisions(nextPending, nextDecisions)
    toast.success(
      `Approved ${provider.name}. They now have verified Course Provider access.`,
    )
  }

  const handleConfirmReject = (provider: PendingProvider, reason: string) => {
    const todayKey = toDateKey(new Date())

    const nextPending = pendingProviders.filter(
      (item) => item.id !== provider.id,
    )
    const nextDecision: PendingReviewDecisionRecord = {
      provider,
      outcome: 'REJECTED',
      reason,
      reviewedAt: todayKey,
    }
    const nextDecisions = [nextDecision, ...decisions]

    updatePendingAndDecisions(nextPending, nextDecisions)
    toast.info(`Rejected ${provider.name} registration and logged reason.`)
  }

  const handleReopenRejected = (decision: PendingReviewDecisionRecord) => {
    const alreadyQueued = pendingProviders.some(
      (item) => item.id === decision.provider.id,
    )
    const nextPending = alreadyQueued
      ? pendingProviders
      : [decision.provider, ...pendingProviders]
    const nextDecisions = decisions.filter((item) => item !== decision)

    updatePendingAndDecisions(nextPending, nextDecisions)
    switchTab('queue')
    toast.success(`Moved ${decision.provider.name} back into Awaiting Review.`)
  }

  const handleResetDemoQueue = () => {
    const reviewedIds = new Set(decisions.map((item) => item.provider.id))
    const restored = INITIAL_PENDING_PROVIDERS.filter(
      (item) => !reviewedIds.has(item.id),
    )
    const nextPending =
      restored.length > 0 ? restored : INITIAL_PENDING_PROVIDERS
    setPendingProviders(nextPending)
    savePendingProviders(nextPending)
    toast.success('Restored sample pending provider applications.')
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <PendingReviewSummaryCards
        pendingProviders={pendingProviders}
        decisions={decisions}
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            switchTab(resolvePendingReviewTab(value))
          }
        }}
        className="flex flex-col gap-4"
      >
        <MobilePageTabs pathname={pathname} />

        <TabsContent value="queue">
          <PendingProvidersSection
            pendingProviders={pendingProviders}
            onInspect={(provider) =>
              setInspectedTarget({ provider, decision: null })
            }
            onApprove={handleApproveProvider}
            onReject={(provider) => setRejectTarget(provider)}
            onOpenHistoryTab={() => switchTab('history')}
            onResetDemoQueue={handleResetDemoQueue}
          />
        </TabsContent>

        <TabsContent value="history">
          <PendingReviewHistorySection
            decisions={decisions}
            onInspectDecision={(decision) =>
              setInspectedTarget({
                provider: decision.provider,
                decision,
              })
            }
            onReopenRejected={handleReopenRejected}
          />
        </TabsContent>
      </Tabs>

      <PendingProviderDetailDialog
        provider={inspectedTarget?.provider ?? null}
        decision={inspectedTarget?.decision ?? null}
        open={Boolean(inspectedTarget)}
        onOpenChange={(open) => {
          if (!open) setInspectedTarget(null)
        }}
        onApprove={handleApproveProvider}
        onRequestReject={(provider) => setRejectTarget(provider)}
      />

      <RejectPendingProviderDialog
        provider={rejectTarget}
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null)
        }}
        onConfirmReject={handleConfirmReject}
      />
    </div>
  )
}
