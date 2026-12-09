import { useContext, useEffect } from 'react'

import {
  HeaderTabsContext,
  type HeaderTabCountEntry,
  type HeaderTabCountTone,
  type HeaderTabCounts,
} from '@/context/HeaderTabsContext'

interface UseHeaderTabCountsOptions {
  tone?: HeaderTabCountTone
}

export function useHeaderTabCounts(
  pathname: string,
  counts: HeaderTabCounts,
  options?: UseHeaderTabCountsOptions,
) {
  const context = useContext(HeaderTabsContext)
  const setTabCounts = context?.setTabCounts
  const clearTabCounts = context?.clearTabCounts
  const tone: HeaderTabCountTone = options?.tone ?? 'issue'

  const serialized = Object.entries(counts)
    .filter(([, count]) => typeof count === 'number' && count > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => `${key}:${count}`)
    .join('|')

  useEffect(() => {
    if (!setTabCounts) return

    const next: HeaderTabCounts = {}
    if (serialized) {
      for (const entry of serialized.split('|')) {
        const [key, rawCount] = entry.split(':')
        const parsed = Number(rawCount)
        if (key && Number.isFinite(parsed) && parsed > 0) {
          next[key] = parsed
        }
      }
    }

    setTabCounts(pathname, next, tone)
  }, [pathname, serialized, setTabCounts, tone])

  useEffect(() => {
    return () => {
      clearTabCounts?.(pathname)
    }
  }, [pathname, clearTabCounts])
}

const EMPTY_TAB_ENTRY: HeaderTabCountEntry = {
  counts: {},
  tone: 'issue',
}

export function useResolvedHeaderTabMeta(
  pathname: string,
): HeaderTabCountEntry {
  const context = useContext(HeaderTabsContext)
  return context?.entriesByPath[pathname] ?? EMPTY_TAB_ENTRY
}

export function useResolvedHeaderTabCounts(pathname: string): HeaderTabCounts {
  return useResolvedHeaderTabMeta(pathname).counts
}
