import { useCallback, useState } from 'react'

import type { ListingViewMode } from '@/components/shared/ViewModeToggle'

const STORAGE_PREFIX = 'skilltrack-view:'

function readStoredViewMode(
  key: string,
  fallback: ListingViewMode,
): ListingViewMode {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`)
    if (raw === 'grid' || raw === 'list') {
      return raw
    }
  } catch {
    // Ignore storage access errors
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
      try {
        localStorage.setItem(`${STORAGE_PREFIX}${sectionKey}`, nextMode)
      } catch {
        // Ignore storage access errors
      }
    },
    [sectionKey],
  )

  return [mode, setMode]
}
