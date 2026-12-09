import { INITIAL_PROVIDER_COURSES } from '@/features/provider/courses/provider-courses-data'
import { INITIAL_PROVIDER_PROFILE } from '@/features/provider/profile/provider-profile-data'
import { INITIAL_PROVIDER_TRAINERS } from '@/features/provider/trainers/provider-trainers-data'
import type { ProviderCourse, ProviderProfile, Trainer } from '@/types/provider'

export const PROVIDER_STORE_UPDATED_EVENT = 'skilltrack:provider-store-updated'

const PROVIDER_PROFILE_KEY = 'skilltrack-provider-profile-v1'
const PROVIDER_COURSES_KEY = 'skilltrack-provider-courses-v1'
const PROVIDER_TRAINERS_KEY = 'skilltrack-provider-trainers-v1'

function notifyProviderStoreUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(PROVIDER_STORE_UPDATED_EVENT))
  }
}

function readStoredValue<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeStoredValue<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    notifyProviderStoreUpdated()
  } catch {
    // Ignore storage access errors
  }
}

export function loadProviderProfile(): ProviderProfile {
  const parsed = readStoredValue<unknown>(
    PROVIDER_PROFILE_KEY,
    INITIAL_PROVIDER_PROFILE,
  )
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return INITIAL_PROVIDER_PROFILE
  }
  return parsed as ProviderProfile
}

export function saveProviderProfile(profile: ProviderProfile): void {
  writeStoredValue(PROVIDER_PROFILE_KEY, profile)
}

export function loadProviderCourses(): ProviderCourse[] {
  const parsed = readStoredValue<unknown>(
    PROVIDER_COURSES_KEY,
    INITIAL_PROVIDER_COURSES,
  )
  return Array.isArray(parsed)
    ? (parsed as ProviderCourse[])
    : INITIAL_PROVIDER_COURSES
}

export function saveProviderCourses(courses: ProviderCourse[]): void {
  writeStoredValue(PROVIDER_COURSES_KEY, courses)
}

export function loadProviderTrainers(): Trainer[] {
  const parsed = readStoredValue<unknown>(
    PROVIDER_TRAINERS_KEY,
    INITIAL_PROVIDER_TRAINERS,
  )
  return Array.isArray(parsed) ? (parsed as Trainer[]) : INITIAL_PROVIDER_TRAINERS
}

export function saveProviderTrainers(trainers: Trainer[]): void {
  writeStoredValue(PROVIDER_TRAINERS_KEY, trainers)
}
