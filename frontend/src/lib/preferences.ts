import { useCallback, useState } from 'react'

import type { ListingViewMode } from '@/components/shared/ViewModeToggle'
import {
  browserStorageAdapter,
  type StorageAdapter,
} from '@/lib/storage-adapter'

const VIEW_STORAGE_PREFIX = 'beluga-view:'

export function readStoredBoolean(
  key: string,
  fallback: boolean,
  storage: StorageAdapter = browserStorageAdapter,
): boolean {
  const raw = storage.getItem(key)
  if (raw === 'true') return true
  if (raw === 'false') return false
  return fallback
}

export function writeStoredBoolean(
  key: string,
  value: boolean,
  storage: StorageAdapter = browserStorageAdapter,
): void {
  storage.setItem(key, String(value))
}

function readStoredViewMode(
  key: string,
  fallback: ListingViewMode,
  storage: StorageAdapter = browserStorageAdapter,
): ListingViewMode {
  const raw = storage.getItem(`${VIEW_STORAGE_PREFIX}${key}`)
  if (raw === 'grid' || raw === 'list') {
    return raw
  }
  return fallback
}

export function useViewMode(
  sectionKey: string,
  defaultMode: ListingViewMode = 'grid',
): [ListingViewMode, (mode: ListingViewMode) => void] {
  const [mode, setModeState] = useState<ListingViewMode>(() =>
    readStoredViewMode(sectionKey, defaultMode),
  )

  const setMode = useCallback(
    (nextMode: ListingViewMode) => {
      setModeState(nextMode)
      browserStorageAdapter.setItem(
        `${VIEW_STORAGE_PREFIX}${sectionKey}`,
        nextMode,
      )
    },
    [sectionKey],
  )

  return [mode, setMode]
}
