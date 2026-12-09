import type { Address } from '@/types/common'
import type { Trainer } from '@/types/provider'

export const EMPTY_TRAINER_ADDRESS: Address = {
  addressLine: '',
  city: '',
  district: '',
  state: '',
  pincode: '',
}

export interface TrainerFormDraft {
  name: string
  qualifications: string
  primaryPhone: string
  secondaryPhone: string
  address: Address
  courseIds: string[]
}

export type TrainerFieldErrorKey =
  | 'name'
  | 'qualifications'
  | 'primaryPhone'
  | 'secondaryPhone'
  | 'addressLine'
  | 'city'
  | 'district'
  | 'state'
  | 'pincode'

export type TrainerFormErrors = Partial<Record<TrainerFieldErrorKey, string>>

function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, '')
}

export function normalizeTrainerDraft(draft: TrainerFormDraft): {
  name: string
  qualifications: string
  primaryPhone: string
  secondaryPhone: string | null
  address: Address
  courseIds: string[]
} {
  const trimmedSecondary = draft.secondaryPhone.trim()
  return {
    name: draft.name.trim(),
    qualifications: draft.qualifications.trim(),
    primaryPhone: draft.primaryPhone.trim(),
    secondaryPhone: trimmedSecondary.length > 0 ? trimmedSecondary : null,
    address: {
      addressLine: draft.address.addressLine.trim(),
      city: draft.address.city.trim(),
      district: draft.address.district.trim(),
      state: draft.address.state.trim(),
      pincode: draft.address.pincode.trim(),
    },
    courseIds: Array.from(new Set(draft.courseIds)),
  }
}

/**
 * Validates trainer creation and edit fields, returning field-keyed error messages.
 */
export function validateTrainerDraft(
  draft: TrainerFormDraft,
): TrainerFormErrors {
  const errors: TrainerFormErrors = {}
  const normalized = normalizeTrainerDraft(draft)

  if (normalized.name.length < 2) {
    errors.name = 'Trainer name must be at least 2 characters.'
  }

  if (normalized.qualifications.length < 3) {
    errors.qualifications =
      'Enter academic or professional qualifications (at least 3 characters).'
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

export function formatTrainerAddress(address: Address): string {
  return [
    address.addressLine,
    address.city,
    address.district,
    address.state,
    address.pincode,
  ]
    .filter(Boolean)
    .join(', ')
}

export function generateTrainerId(existingTrainers: Trainer[]): string {
  const highestSuffix = existingTrainers.reduce((max, trainer) => {
    const match = trainer.id.match(/(\d+)$/)
    const parsed = match ? Number(match[1]) : 100
    return Number.isFinite(parsed) && parsed > max ? parsed : max
  }, 100)
  return `TRN-2026-${String(highestSuffix + 5).padStart(4, '0')}`
}

export const INITIAL_PROVIDER_TRAINERS: Trainer[] = [
  {
    id: 'TRN-2026-0101',
    name: 'Dr. Kavita Rao',
    qualifications:
      'Ph.D. in Distributed Systems, Certified Kubernetes Administrator (CKA)',
    primaryPhone: '+91 98450 44120',
    secondaryPhone: '+91 98450 44121',
    address: {
      addressLine: '28, 12th Main, HAL 2nd Stage, Indiranagar',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pincode: '560008',
    },
    courseIds: ['course-k8s-prod', 'course-linux-sre'],
    avgRating: 4.9,
  },
  {
    id: 'TRN-2026-0106',
    name: 'Vikram Kulkarni',
    qualifications:
      'M.Tech Cloud Infrastructure, AWS Solutions Architect Professional, HashiCorp Terraform Associate',
    primaryPhone: '+91 97654 88310',
    secondaryPhone: null,
    address: {
      addressLine: '112, Prabhat Road, Deccan Gymkhana',
      city: 'Pune',
      district: 'Pune',
      state: 'Maharashtra',
      pincode: '411004',
    },
    courseIds: ['course-cicd-tf', 'course-k8s-prod'],
    avgRating: 4.8,
  },
  {
    id: 'TRN-2026-0112',
    name: 'Ananya Deshpande',
    qualifications:
      'B.E. Computer Science, Linux Foundation Certified Engineer (LFCE)',
    primaryPhone: '+91 98230 51904',
    secondaryPhone: '+91 98230 51905',
    address: {
      addressLine: '15, Madhapur Kavuri Hills Phase II',
      city: 'Hyderabad',
      district: 'Rangareddy',
      state: 'Telangana',
      pincode: '500081',
    },
    courseIds: ['course-linux-sre'],
    avgRating: 4.7,
  },
  {
    id: 'TRN-2026-0118',
    name: 'Rohan Malhotra',
    qualifications:
      'B.Tech Information Technology, Red Hat Certified System Administrator',
    primaryPhone: '+91 99100 62345',
    secondaryPhone: null,
    address: {
      addressLine: '44, DLF Phase III, Sector 24',
      city: 'Gurugram',
      district: 'Gurugram',
      state: 'Haryana',
      pincode: '122002',
    },
    courseIds: ['course-legacy-deploy', 'course-cicd-tf'],
    avgRating: 4.5,
  },
]
