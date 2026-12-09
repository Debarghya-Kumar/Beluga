import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ProfileFormSections } from '@/features/student/profile/ProfileFormSections'
import { ProfileOverviewCard } from '@/features/student/profile/ProfileOverviewCard'
import {
  areProfilesEqual,
  getCategoryErrorCounts,
  getFirstErrorCategory,
  normalizeStudentProfile,
  resolveProfileCategory,
  validateStudentProfile,
  type ProfileCategory,
  type ProfileFieldErrorKey,
  type StudentProfileErrors,
} from '@/features/student/profile/student-profile-data'
import {
  loadStudentProfile,
  saveStudentProfile,
} from '@/features/student/student-store'
import { useStudentCertificates } from '@/features/student/student-store'
import type { Address } from '@/types/common'
import type {
  StudentCertificate,
  StudentEducationEntry,
  StudentProfile,
} from '@/types/student'

type AddressKind = 'present' | 'permanent'

const ADDRESS_FIELD_ERROR_KEYS: Record<
  AddressKind,
  Record<keyof Address, ProfileFieldErrorKey>
> = {
  present: {
    addressLine: 'presentAddressLine',
    city: 'presentCity',
    district: 'presentDistrict',
    state: 'presentState',
    pincode: 'presentPincode',
  },
  permanent: {
    addressLine: 'permanentAddressLine',
    city: 'permanentCity',
    district: 'permanentDistrict',
    state: 'permanentState',
    pincode: 'permanentPincode',
  },
}

export default function StudentProfilePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolveProfileCategory(searchParams.get('tab'))

  const {
    certificates,
    addCertificate,
    updateCertificate,
    removeCertificate,
  } = useStudentCertificates()

  const [savedProfile, setSavedProfile] =
    useState<StudentProfile>(loadStudentProfile)
  const [draftProfile, setDraftProfile] =
    useState<StudentProfile>(loadStudentProfile)
  const [errors, setErrors] = useState<StudentProfileErrors>({})
  const [errorAlertVisible, setErrorAlertVisible] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)

  const isDirty = useMemo(
    () => !areProfilesEqual(draftProfile, savedProfile),
    [draftProfile, savedProfile],
  )

  const clearFieldErrors = (keys: ProfileFieldErrorKey[]) => {
    if (keys.length === 0) return
    setErrors((prev) => {
      let changed = false
      const next = { ...prev }
      for (const key of keys) {
        if (next[key]) {
          delete next[key]
          changed = true
        }
      }
      return changed ? next : prev
    })
  }

  const clearFieldError = (key?: ProfileFieldErrorKey) => {
    if (!key) return
    clearFieldErrors([key])
  }

  const handleUpdateField = <K extends keyof StudentProfile>(
    field: K,
    value: StudentProfile[K],
    errorKey?: ProfileFieldErrorKey,
  ) => {
    setDraftProfile((prev) => ({
      ...prev,
      [field]: value,
    }))
    clearFieldError(errorKey)
  }

  const handleUpdateAddress = <K extends keyof Address>(
    kind: AddressKind,
    field: K,
    value: Address[K],
  ) => {
    const syncPermanent = kind === 'present' && draftProfile.sameAsPresentAddress
    setDraftProfile((prev) => {
      if (kind === 'present') {
        const nextPresent = {
          ...prev.presentAddress,
          [field]: value,
        }
        return {
          ...prev,
          presentAddress: nextPresent,
          permanentAddress: prev.sameAsPresentAddress
            ? { ...nextPresent }
            : prev.permanentAddress,
        }
      }

      return {
        ...prev,
        permanentAddress: {
          ...prev.permanentAddress,
          [field]: value,
        },
      }
    })

    clearFieldErrors(
      syncPermanent
        ? [
            ADDRESS_FIELD_ERROR_KEYS.present[field],
            ADDRESS_FIELD_ERROR_KEYS.permanent[field],
          ]
        : [ADDRESS_FIELD_ERROR_KEYS[kind][field]],
    )
  }

  const handleToggleSameAsPresent = (checked: boolean) => {
    setDraftProfile((prev) => ({
      ...prev,
      sameAsPresentAddress: checked,
      permanentAddress: checked
        ? { ...prev.presentAddress }
        : prev.permanentAddress,
    }))
    if (checked) {
      clearFieldErrors(Object.values(ADDRESS_FIELD_ERROR_KEYS.permanent))
    }
  }

  const handleAddEducation = (entry: Omit<StudentEducationEntry, 'id'>) => {
    const nextEntry: StudentEducationEntry = {
      ...entry,
      id: `edu-${Date.now()}`,
    }
    setDraftProfile((prev) => {
      const nextEducations = [nextEntry, ...prev.educations]
      return {
        ...prev,
        lastQualification: nextEducations[0].qualification,
        educations: nextEducations,
      }
    })
    clearFieldError('educations')
    toast.success(`Added education at "${nextEntry.institution}".`)
  }

  const handleUpdateEducationEntry = (
    id: string,
    patch: Omit<StudentEducationEntry, 'id'>,
  ) => {
    setDraftProfile((prev) => {
      const nextEducations = prev.educations.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      )
      return {
        ...prev,
        lastQualification:
          nextEducations[0]?.qualification ?? prev.lastQualification,
        educations: nextEducations,
      }
    })
    clearFieldError('educations')
    toast.success('Updated education entry.')
  }

  const handleRemoveEducationEntry = (id: string) => {
    setDraftProfile((prev) => {
      const nextEducations = prev.educations.filter((item) => item.id !== id)
      return {
        ...prev,
        lastQualification:
          nextEducations[0]?.qualification ?? prev.lastQualification,
        educations: nextEducations,
      }
    })
    toast.info('Removed education entry.')
  }

  const handleAddCert = (cert: Omit<StudentCertificate, 'id' | 'source'>) => {
    const created = addCertificate(cert)
    toast.success(`Added certification "${created.title}".`)
  }

  const handleUpdateCert = (
    id: string,
    cert: Omit<StudentCertificate, 'id' | 'source'>,
  ) => {
    updateCertificate(id, cert)
    toast.success(`Updated certification "${cert.title}".`)
  }

  const handleRemoveCert = (id: string) => {
    removeCertificate(id)
    toast.info('Removed external certification.')
  }

  const handleSave = () => {
    const nextErrors = validateStudentProfile(draftProfile)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setErrorAlertVisible(true)

      const categoryCounts = getCategoryErrorCounts(nextErrors)
      if (categoryCounts[activeTab] === 0) {
        const firstInvalidTab = getFirstErrorCategory(nextErrors)
        if (firstInvalidTab) {
          setSearchParams({ tab: firstInvalidTab }, { replace: true })
        }
      }

      toast.error('Please review the highlighted profile fields.')
      return
    }

    const normalized = normalizeStudentProfile(draftProfile)
    setSavedProfile(normalized)
    saveStudentProfile(normalized)
    setDraftProfile(normalized)
    setErrors({})
    setErrorAlertVisible(false)
    setLastSavedAt(
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    )
    toast.success('Student profile updated.')
  }

  const handleReset = () => {
    setDraftProfile(savedProfile)
    setErrors({})
    setErrorAlertVisible(false)
    toast.info('Reverted unsaved profile changes.')
  }

  const handleTabChange = (nextTab: ProfileCategory) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', nextTab)
        return next
      },
      { replace: true },
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <ProfileOverviewCard
        profile={draftProfile}
        isDirty={isDirty}
        lastSavedAt={lastSavedAt}
      />

      <ProfileFormSections
        profile={draftProfile}
        certificates={certificates}
        errors={errors}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        isDirty={isDirty}
        errorAlertVisible={errorAlertVisible}
        onDismissErrorAlert={() => setErrorAlertVisible(false)}
        onUpdateField={handleUpdateField}
        onUpdateAddress={handleUpdateAddress}
        onToggleSameAsPresent={handleToggleSameAsPresent}
        onAddEducation={handleAddEducation}
        onUpdateEducationEntry={handleUpdateEducationEntry}
        onRemoveEducationEntry={handleRemoveEducationEntry}
        onAddCertificate={handleAddCert}
        onUpdateCertificate={handleUpdateCert}
        onRemoveCertificate={handleRemoveCert}
        onSave={handleSave}
        onReset={handleReset}
      />
    </div>
  )
}
