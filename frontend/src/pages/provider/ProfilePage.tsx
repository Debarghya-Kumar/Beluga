import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ProviderProfileFormSections } from '@/features/provider/profile/ProviderProfileFormSections'
import { ProviderProfileOverviewCard } from '@/features/provider/profile/ProviderProfileOverviewCard'
import {
  areProviderProfilesEqual,
  getFirstProviderErrorCategory,
  normalizeProviderProfile,
  resolveProviderProfileCategory,
  validateProviderProfile,
  type ProviderProfileCategory,
  type ProviderProfileErrorKey,
  type ProviderProfileErrors,
} from '@/features/provider/profile/provider-profile-data'
import {
  loadProviderProfile,
  saveProviderProfile,
} from '@/features/provider/provider-store'
import type { Address } from '@/types/common'
import type { ProviderProfile } from '@/types/provider'

export default function ProviderProfilePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolveProviderProfileCategory(searchParams.get('tab'))

  const [savedProfile, setSavedProfile] =
    useState<ProviderProfile>(loadProviderProfile)
  const [draftProfile, setDraftProfile] =
    useState<ProviderProfile>(loadProviderProfile)
  const [errors, setErrors] = useState<ProviderProfileErrors>({})
  const [errorAlertVisible, setErrorAlertVisible] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)

  const isDirty = useMemo(
    () => !areProviderProfilesEqual(draftProfile, savedProfile),
    [draftProfile, savedProfile],
  )

  const clearErrorKey = (key: ProviderProfileErrorKey) => {
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleUpdateField = <K extends keyof ProviderProfile>(
    field: K,
    value: ProviderProfile[K],
    errorKey?: ProviderProfileErrorKey,
  ) => {
    setDraftProfile((prev) => ({ ...prev, [field]: value }))
    if (errorKey) {
      clearErrorKey(errorKey)
    }
  }

  const handleUpdateAddressField = <K extends keyof Address>(
    field: K,
    value: Address[K],
  ) => {
    setDraftProfile((prev) => ({
      ...prev,
      address: { ...prev.address, [field]: value },
    }))
    clearErrorKey(field)
  }

  const handleTabChange = (nextTab: ProviderProfileCategory) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', nextTab)
        return next
      },
      { replace: true },
    )
  }

  const handleSave = () => {
    const nextErrors = validateProviderProfile(draftProfile)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setErrorAlertVisible(true)
      const firstErrorTab = getFirstProviderErrorCategory(nextErrors)
      if (firstErrorTab && firstErrorTab !== activeTab) {
        handleTabChange(firstErrorTab)
      }
      toast.error('Please resolve the highlighted provider profile fields.')
      return
    }

    const normalized = normalizeProviderProfile(draftProfile)
    setSavedProfile(normalized)
    saveProviderProfile(normalized)
    setDraftProfile(normalized)
    setErrors({})
    setErrorAlertVisible(false)
    setLastSavedAt(
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    )
    toast.success('Course Provider profile saved.')
  }

  const handleReset = () => {
    setDraftProfile(savedProfile)
    setErrors({})
    setErrorAlertVisible(false)
    toast.info('Reverted unsaved provider profile changes.')
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <ProviderProfileOverviewCard
        profile={draftProfile}
        isDirty={isDirty}
        lastSavedAt={lastSavedAt}
      />

      <ProviderProfileFormSections
        profile={draftProfile}
        errors={errors}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        isDirty={isDirty}
        errorAlertVisible={errorAlertVisible}
        onDismissErrorAlert={() => setErrorAlertVisible(false)}
        onUpdateField={handleUpdateField}
        onUpdateAddressField={handleUpdateAddressField}
        onSave={handleSave}
        onReset={handleReset}
      />
    </div>
  )
}
