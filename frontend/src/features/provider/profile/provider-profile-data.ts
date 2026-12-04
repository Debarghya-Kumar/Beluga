import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import type { ProviderType } from '@/types/common'
import type { ProviderProfile } from '@/types/provider'

export const PROVIDER_ACCOUNT_HANDLE = '@apexcloud'
export const PROVIDER_ACCOUNT_EMAIL = 'provider@skilltrack.local'

export const PROVIDER_TYPE_OPTIONS: ReadonlyArray<{
  value: ProviderType
  label: string
}> = [
  { value: 'PRIVATE', label: 'Private Institution / Academy' },
  { value: 'GOVERNMENT', label: 'Government Institute / Polytechnic' },
]

export const PROVIDER_TYPE_LABELS: Record<ProviderType, string> = {
  PRIVATE: 'Private',
  GOVERNMENT: 'Government',
}

export const INITIAL_PROVIDER_PROFILE: ProviderProfile = {
  id: 'PRV-2026-0101',
  name: 'Apex Cloud Academy',
  ownerName: 'Arvind Narayan',
  providerType: 'PRIVATE',
  primaryPhone: '+91 80 4123 9000',
  secondaryPhone: '+91 98450 90001',
  websiteUrl: 'https://apexcloud.example.edu',
  address: {
    addressLine: '2nd Floor, Cloud Plaza, Indiranagar 100 Feet Road',
    city: 'Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    pincode: '560038',
  },
}

export type ProviderProfileErrorKey =
  | 'name'
  | 'ownerName'
  | 'providerType'
  | 'websiteUrl'
  | 'primaryPhone'
  | 'secondaryPhone'
  | 'addressLine'
  | 'city'
  | 'district'
  | 'state'
  | 'pincode'

export type ProviderProfileErrors = Partial<
  Record<ProviderProfileErrorKey, string>
>

function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, '')
}

export function normalizeProviderProfile(
  profile: ProviderProfile,
): ProviderProfile {
  const trimmedSecondary = profile.secondaryPhone?.trim() ?? ''
  return {
    id: profile.id,
    name: profile.name.trim(),
    ownerName: profile.ownerName.trim(),
    providerType: profile.providerType,
    primaryPhone: profile.primaryPhone.trim(),
    secondaryPhone: trimmedSecondary.length > 0 ? trimmedSecondary : null,
    websiteUrl: profile.websiteUrl.trim(),
    address: {
      addressLine: profile.address.addressLine.trim(),
      city: profile.address.city.trim(),
      district: profile.address.district.trim(),
      state: profile.address.state.trim(),
      pincode: profile.address.pincode.trim(),
    },
  }
}

/**
 * Validates Course Provider profile fields including safe website URL and 6-digit pincode.
 */
export function validateProviderProfile(
  profile: ProviderProfile,
): ProviderProfileErrors {
  const errors: ProviderProfileErrors = {}
  const normalized = normalizeProviderProfile(profile)

  if (normalized.name.length < 2) {
    errors.name = 'Organization name must be at least 2 characters.'
  }

  if (normalized.ownerName.length < 2) {
    errors.ownerName = 'Owner name must be at least 2 characters.'
  }

  if (
    normalized.providerType !== 'PRIVATE' &&
    normalized.providerType !== 'GOVERNMENT'
  ) {
    errors.providerType = 'Select a valid provider type.'
  }

  if (!normalized.websiteUrl) {
    errors.websiteUrl = 'Website URL is required.'
  } else if (!isSafeHttpUrl(normalized.websiteUrl)) {
    errors.websiteUrl = 'Website URL must start with https:// or http://'
  }

  const primaryDigits = digitsOnly(normalized.primaryPhone)
  if (primaryDigits.length < 10 || primaryDigits.length > 15) {
    errors.primaryPhone = 'Primary phone must include 10 to 15 digits.'
  }

  if (normalized.secondaryPhone !== null) {
    const secondaryDigits = digitsOnly(normalized.secondaryPhone)
    if (secondaryDigits.length < 10 || secondaryDigits.length > 15) {
      errors.secondaryPhone =
        'Secondary phone must include 10 to 15 digits when provided.'
    } else if (secondaryDigits === primaryDigits) {
      errors.secondaryPhone =
        'Secondary phone must differ from primary phone.'
    }
  }

  if (!normalized.address.addressLine) {
    errors.addressLine = 'Address line is required.'
  }
  if (!normalized.address.city) {
    errors.city = 'City is required.'
  }
  if (!normalized.address.district) {
    errors.district = 'District is required.'
  }
  if (!normalized.address.state) {
    errors.state = 'State is required.'
  }
  if (!/^\d{6}$/.test(normalized.address.pincode)) {
    errors.pincode = 'Pincode must be a 6-digit number.'
  }

  return errors
}

export function areProviderProfilesEqual(
  first: ProviderProfile,
  second: ProviderProfile,
): boolean {
  const a = normalizeProviderProfile(first)
  const b = normalizeProviderProfile(second)

  return (
    a.id === b.id &&
    a.name === b.name &&
    a.ownerName === b.ownerName &&
    a.providerType === b.providerType &&
    a.primaryPhone === b.primaryPhone &&
    a.secondaryPhone === b.secondaryPhone &&
    a.websiteUrl === b.websiteUrl &&
    a.address.addressLine === b.address.addressLine &&
    a.address.city === b.address.city &&
    a.address.district === b.address.district &&
    a.address.state === b.address.state &&
    a.address.pincode === b.address.pincode
  )
}

export type ProviderProfileCategory = 'organization' | 'contact' | 'address'

export const PROVIDER_PROFILE_CATEGORIES: ReadonlyArray<{
  id: ProviderProfileCategory
  label: string
}> = [
  { id: 'organization', label: 'Organization' },
  { id: 'contact', label: 'Phone Numbers' },
  { id: 'address', label: 'Address' },
]

const FIELD_TO_CATEGORY: Record<
  ProviderProfileErrorKey,
  ProviderProfileCategory
> = {
  name: 'organization',
  ownerName: 'organization',
  providerType: 'organization',
  websiteUrl: 'organization',
  primaryPhone: 'contact',
  secondaryPhone: 'contact',
  addressLine: 'address',
  city: 'address',
  district: 'address',
  state: 'address',
  pincode: 'address',
}

export function resolveProviderProfileCategory(
  rawTab: string | null,
): ProviderProfileCategory {
  if (
    rawTab === 'organization' ||
    rawTab === 'contact' ||
    rawTab === 'address'
  ) {
    return rawTab
  }
  return 'organization'
}

export function getProviderCategoryErrorCounts(
  errors: ProviderProfileErrors,
): Record<ProviderProfileCategory, number> {
  const counts: Record<ProviderProfileCategory, number> = {
    organization: 0,
    contact: 0,
    address: 0,
  }
  for (const key of Object.keys(errors) as ProviderProfileErrorKey[]) {
    if (errors[key]) {
      const category = FIELD_TO_CATEGORY[key]
      counts[category] += 1
    }
  }
  return counts
}

export function getFirstProviderErrorCategory(
  errors: ProviderProfileErrors,
): ProviderProfileCategory | null {
  const counts = getProviderCategoryErrorCounts(errors)
  for (const category of PROVIDER_PROFILE_CATEGORIES) {
    if (counts[category.id] > 0) {
      return category.id
    }
  }
  return null
}
