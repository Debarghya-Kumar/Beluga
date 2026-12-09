import {
  readStoredArray,
  readStoredObject,
  writeStoredJson,
} from '@/features/shared/platform-store'
import { INITIAL_PROVIDER_COURSES } from '@/features/provider/courses/provider-courses-data'
import { INITIAL_PROVIDER_PROFILE } from '@/features/provider/profile/provider-profile-data'
import { INITIAL_PROVIDER_TRAINERS } from '@/features/provider/trainers/provider-trainers-data'
import {
  browserStorageAdapter,
  type StorageAdapter,
} from '@/lib/storage-adapter'
import type { ProviderCourse, ProviderProfile, Trainer } from '@/types/provider'

export const PROVIDER_STORE_UPDATED_EVENT = 'beluga:provider-store-updated'

const PROVIDER_PROFILE_KEY = 'beluga-provider-profile-v1'
const PROVIDER_COURSES_KEY = 'beluga-provider-courses-v1'
const PROVIDER_TRAINERS_KEY = 'beluga-provider-trainers-v1'

export function loadProviderProfile(
  storage: StorageAdapter = browserStorageAdapter,
): ProviderProfile {
  return readStoredObject(
    PROVIDER_PROFILE_KEY,
    INITIAL_PROVIDER_PROFILE,
    storage,
  )
}

export function saveProviderProfile(
  profile: ProviderProfile,
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    PROVIDER_PROFILE_KEY,
    profile,
    PROVIDER_STORE_UPDATED_EVENT,
    storage,
  )
}

export function loadProviderCourses(
  storage: StorageAdapter = browserStorageAdapter,
): ProviderCourse[] {
  return readStoredArray(PROVIDER_COURSES_KEY, INITIAL_PROVIDER_COURSES, {
    storage,
  })
}

export function saveProviderCourses(
  courses: ProviderCourse[],
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    PROVIDER_COURSES_KEY,
    courses,
    PROVIDER_STORE_UPDATED_EVENT,
    storage,
  )
}

export function loadProviderTrainers(
  storage: StorageAdapter = browserStorageAdapter,
): Trainer[] {
  return readStoredArray(PROVIDER_TRAINERS_KEY, INITIAL_PROVIDER_TRAINERS, {
    storage,
  })
}

export function saveProviderTrainers(
  trainers: Trainer[],
  storage: StorageAdapter = browserStorageAdapter,
): void {
  writeStoredJson(
    PROVIDER_TRAINERS_KEY,
    trainers,
    PROVIDER_STORE_UPDATED_EVENT,
    storage,
  )
}
