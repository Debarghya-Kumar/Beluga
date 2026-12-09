import type { Address, QualificationLevel } from '@/types/common'
import type { StudentEducationEntry, StudentProfile } from '@/types/student'

export const STUDENT_ACCOUNT_EMAIL = 'student@skilltrack.local'

export const QUALIFICATION_OPTIONS: ReadonlyArray<{
  value: QualificationLevel
  label: string
}> = [
  { value: '10th', label: '10th Standard' },
  { value: '12th', label: '12th Standard' },
  { value: 'undergrad', label: 'Undergraduate (UG)' },
  { value: 'post-grad', label: 'Postgraduate (PG)' },
  { value: 'phd', label: 'PhD / Doctorate' },
]

export const QUALIFICATION_LABELS: Record<QualificationLevel, string> = {
  '10th': '10th Standard',
  '12th': '12th Standard',
  undergrad: 'Undergraduate (UG)',
  'post-grad': 'Postgraduate (PG)',
  phd: 'PhD / Doctorate',
}

export const EMPLOYMENT_STATUS_OPTIONS: ReadonlyArray<string> = [
  'Employed',
  'Seeking Opportunities',
  'Full-Time Student',
  'Freelance / Self-Employed',
]

export const INITIAL_STUDENT_PROFILE: StudentProfile = {
  id: 'STU-2026-0418',
  name: 'Amitendu Roy',
  dateOfBirth: '2001-05-14',
  lastQualification: 'undergrad',
  educations: [
    {
      id: 'edu-1',
      qualification: 'undergrad',
      institution: 'RV College of Engineering',
      fieldOfStudy: 'B.E. in Computer Science & Engineering',
      startYear: '2019',
      endYear: '2023',
      gradeOrPercentage: '8.7 CGPA',
    },
    {
      id: 'edu-2',
      qualification: '12th',
      institution: 'National Public School',
      fieldOfStudy: 'Physics, Chemistry & Mathematics',
      startYear: '2017',
      endYear: '2019',
      gradeOrPercentage: '93.4%',
    },
  ],
  primaryPhone: '+91 98765 43210',
  secondaryPhone: '+91 91234 56789',
  employmentStatus: 'Employed',
  employer: 'Vertex FinTech Systems',
  currentRole: 'Junior Backend Engineer',
  presentAddress: {
    addressLine: '42, 3rd Cross, Koramangala 4th Block',
    city: 'Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    pincode: '560034',
  },
  permanentAddress: {
    addressLine: '18, Park Street, Salt Lake Sector II',
    city: 'Kolkata',
    district: 'North 24 Parganas',
    state: 'West Bengal',
    pincode: '700091',
  },
  sameAsPresentAddress: false,
}

export type ProfileFieldErrorKey =
  | 'name'
  | 'dateOfBirth'
  | 'educations'
  | 'primaryPhone'
  | 'secondaryPhone'
  | 'employmentStatus'
  | 'currentRole'
  | 'presentAddressLine'
  | 'presentCity'
  | 'presentDistrict'
  | 'presentState'
  | 'presentPincode'
  | 'permanentAddressLine'
  | 'permanentCity'
  | 'permanentDistrict'
  | 'permanentState'
  | 'permanentPincode'

export type StudentProfileErrors = Partial<Record<ProfileFieldErrorKey, string>>

function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, '')
}

function normalizeAddress(address: Address): Address {
  return {
    addressLine: address.addressLine.trim(),
    city: address.city.trim(),
    district: address.district.trim(),
    state: address.state.trim(),
    pincode: address.pincode.trim(),
  }
}

function validateAddressFields(
  address: Address,
  prefix: 'present' | 'permanent',
  label: string,
  errors: StudentProfileErrors,
) {
  const keyMap =
    prefix === 'present'
      ? {
          addressLine: 'presentAddressLine' as const,
          city: 'presentCity' as const,
          district: 'presentDistrict' as const,
          state: 'presentState' as const,
          pincode: 'presentPincode' as const,
        }
      : {
          addressLine: 'permanentAddressLine' as const,
          city: 'permanentCity' as const,
          district: 'permanentDistrict' as const,
          state: 'permanentState' as const,
          pincode: 'permanentPincode' as const,
        }

  if (!address.addressLine) {
    errors[keyMap.addressLine] = `${label} address line is required.`
  }
  if (!address.city) {
    errors[keyMap.city] = `${label} city is required.`
  }
  if (!address.district) {
    errors[keyMap.district] = `${label} district is required.`
  }
  if (!address.state) {
    errors[keyMap.state] = `${label} state is required.`
  }
  if (!/^\d{6}$/.test(address.pincode)) {
    errors[keyMap.pincode] = `${label} pincode must be a 6-digit number.`
  }
}

function areAddressesEqual(first: Address, second: Address): boolean {
  return (
    first.addressLine === second.addressLine &&
    first.city === second.city &&
    first.district === second.district &&
    first.state === second.state &&
    first.pincode === second.pincode
  )
}

function normalizeEducationEntry(
  entry: StudentEducationEntry,
): StudentEducationEntry {
  const trimmedGrade = entry.gradeOrPercentage?.trim() ?? ''
  return {
    id: entry.id,
    qualification: entry.qualification,
    institution: entry.institution.trim(),
    fieldOfStudy: entry.fieldOfStudy.trim(),
    startYear: entry.startYear.trim(),
    endYear: entry.endYear.trim(),
    gradeOrPercentage: trimmedGrade.length > 0 ? trimmedGrade : null,
  }
}

export function normalizeStudentProfile(
  profile: StudentProfile,
): StudentProfile {
  const trimmedSecondary = profile.secondaryPhone?.trim() ?? ''
  const trimmedEmployer = profile.employer?.trim() ?? ''
  const normalizedEducations = profile.educations.map(normalizeEducationEntry)
  const normalizedPresent = normalizeAddress(profile.presentAddress)
  const normalizedPermanent = profile.sameAsPresentAddress
    ? { ...normalizedPresent }
    : normalizeAddress(profile.permanentAddress)

  return {
    id: profile.id,
    name: profile.name.trim(),
    dateOfBirth: profile.dateOfBirth.trim(),
    lastQualification:
      normalizedEducations[0]?.qualification ?? profile.lastQualification,
    educations: normalizedEducations,
    primaryPhone: profile.primaryPhone.trim(),
    secondaryPhone: trimmedSecondary.length > 0 ? trimmedSecondary : null,
    employmentStatus: profile.employmentStatus.trim(),
    employer: trimmedEmployer.length > 0 ? trimmedEmployer : null,
    currentRole: profile.currentRole.trim(),
    presentAddress: normalizedPresent,
    permanentAddress: normalizedPermanent,
    sameAsPresentAddress: profile.sameAsPresentAddress,
  }
}

export function validateStudentProfile(
  profile: StudentProfile,
): StudentProfileErrors {
  const errors: StudentProfileErrors = {}
  const normalized = normalizeStudentProfile(profile)

  if (normalized.name.length < 2) {
    errors.name = 'Full name must be at least 2 characters.'
  }

  if (!normalized.dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required.'
  } else {
    const parsed = new Date(`${normalized.dateOfBirth}T00:00:00`)
    const today = new Date()
    if (Number.isNaN(parsed.getTime())) {
      errors.dateOfBirth = 'Enter a valid date of birth.'
    } else if (parsed > today) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.'
    }
  }

  if (normalized.educations.length === 0) {
    errors.educations = 'Add at least one education record.'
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

  if (!normalized.employmentStatus) {
    errors.employmentStatus = 'Select an employment status.'
  }

  if (normalized.currentRole.length < 2) {
    errors.currentRole = 'Current or target role must be at least 2 characters.'
  }

  validateAddressFields(normalized.presentAddress, 'present', 'Present', errors)
  if (!normalized.sameAsPresentAddress) {
    validateAddressFields(
      normalized.permanentAddress,
      'permanent',
      'Permanent',
      errors,
    )
  }

  return errors
}

export function calculateAge(dateOfBirth: string): number | null {
  if (!dateOfBirth) return null
  const birth = new Date(`${dateOfBirth}T00:00:00`)
  if (Number.isNaN(birth.getTime())) return null

  const today = new Date()
  if (birth > today) return null

  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1
  }
  return age >= 0 ? age : null
}

function areEducationsEqual(
  first: StudentEducationEntry[],
  second: StudentEducationEntry[],
): boolean {
  if (first.length !== second.length) return false
  return first.every((item, index) => {
    const other = second[index]
    return (
      item.id === other.id &&
      item.qualification === other.qualification &&
      item.institution === other.institution &&
      item.fieldOfStudy === other.fieldOfStudy &&
      item.startYear === other.startYear &&
      item.endYear === other.endYear &&
      item.gradeOrPercentage === other.gradeOrPercentage
    )
  })
}

export function areProfilesEqual(
  first: StudentProfile,
  second: StudentProfile,
): boolean {
  const a = normalizeStudentProfile(first)
  const b = normalizeStudentProfile(second)

  return (
    a.id === b.id &&
    a.name === b.name &&
    a.dateOfBirth === b.dateOfBirth &&
    a.lastQualification === b.lastQualification &&
    areEducationsEqual(a.educations, b.educations) &&
    a.primaryPhone === b.primaryPhone &&
    a.secondaryPhone === b.secondaryPhone &&
    a.employmentStatus === b.employmentStatus &&
    a.employer === b.employer &&
    a.currentRole === b.currentRole &&
    a.sameAsPresentAddress === b.sameAsPresentAddress &&
    areAddressesEqual(a.presentAddress, b.presentAddress) &&
    areAddressesEqual(a.permanentAddress, b.permanentAddress)
  )
}

export type ProfileCategory =
  | 'personal'
  | 'education'
  | 'certifications'
  | 'contact'
  | 'address'
  | 'employment'

export const PROFILE_CATEGORIES: ReadonlyArray<{
  id: ProfileCategory
  label: string
}> = [
  { id: 'personal', label: 'Personal' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'employment', label: 'Employment' },
  { id: 'contact', label: 'Phone Numbers' },
  { id: 'address', label: 'Address' },
]

const FIELD_TO_CATEGORY: Record<ProfileFieldErrorKey, ProfileCategory> = {
  name: 'personal',
  dateOfBirth: 'personal',
  educations: 'education',
  primaryPhone: 'contact',
  secondaryPhone: 'contact',
  employmentStatus: 'employment',
  currentRole: 'employment',
  presentAddressLine: 'address',
  presentCity: 'address',
  presentDistrict: 'address',
  presentState: 'address',
  presentPincode: 'address',
  permanentAddressLine: 'address',
  permanentCity: 'address',
  permanentDistrict: 'address',
  permanentState: 'address',
  permanentPincode: 'address',
}

export function resolveProfileCategory(rawTab: string | null): ProfileCategory {
  if (
    rawTab === 'personal' ||
    rawTab === 'education' ||
    rawTab === 'certifications' ||
    rawTab === 'contact' ||
    rawTab === 'employment' ||
    rawTab === 'address'
  ) {
    return rawTab
  }
  return 'personal'
}

export function getCategoryErrorCounts(
  errors: StudentProfileErrors,
): Record<ProfileCategory, number> {
  const counts: Record<ProfileCategory, number> = {
    personal: 0,
    education: 0,
    certifications: 0,
    contact: 0,
    employment: 0,
    address: 0,
  }
  for (const key of Object.keys(errors) as ProfileFieldErrorKey[]) {
    if (errors[key]) {
      const category = FIELD_TO_CATEGORY[key]
      counts[category] += 1
    }
  }
  return counts
}

export function getFirstErrorCategory(
  errors: StudentProfileErrors,
): ProfileCategory | null {
  const counts = getCategoryErrorCounts(errors)
  for (const category of PROFILE_CATEGORIES) {
    if (counts[category.id] > 0) {
      return category.id
    }
  }
  return null
}
