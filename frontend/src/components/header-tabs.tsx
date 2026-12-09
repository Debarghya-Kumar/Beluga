import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react'
import { useState } from 'react'

export type HeaderTabCounts = Record<string, number | undefined>
export type HeaderTabCountTone = 'issue' | 'neutral'

export interface HeaderTabCountEntry {
  counts: HeaderTabCounts
  tone: HeaderTabCountTone
}

interface HeaderTabsContextValue {
  entriesByPath: Record<string, HeaderTabCountEntry | undefined>
  setTabCounts: (
    pathname: string,
    counts: HeaderTabCounts,
    tone?: HeaderTabCountTone,
  ) => void
  clearTabCounts: (pathname: string) => void
}

const HeaderTabsContext = createContext<HeaderTabsContextValue | null>(null)

function normalizeCounts(counts: HeaderTabCounts): HeaderTabCounts {
  const next: HeaderTabCounts = {}
  for (const [key, value] of Object.entries(counts)) {
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      next[key] = value
    }
  }
  return next
}

function areCountsEqual(a: HeaderTabCounts, b: HeaderTabCounts): boolean {
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  for (const key of keysA) {
    if (a[key] !== b[key]) return false
  }
  return true
}

export function HeaderTabsProvider({ children }: { children: ReactNode }) {
  const [entriesByPath, setEntriesByPath] = useState<
    Record<string, HeaderTabCountEntry | undefined>
  >({})

  const setTabCounts = useCallback(
    (
      pathname: string,
      counts: HeaderTabCounts,
      tone: HeaderTabCountTone = 'issue',
    ) => {
      setEntriesByPath((prev) => {
        const existing = prev[pathname]
        if (
          existing &&
          existing.tone === tone &&
          areCountsEqual(existing.counts, counts)
        ) {
          return prev
        }
        return {
          ...prev,
          [pathname]: { counts, tone },
        }
      })
    },
    [],
  )

  const clearTabCounts = useCallback((pathname: string) => {
    setEntriesByPath((prev) => {
      if (!(pathname in prev)) return prev
      const next = { ...prev }
      delete next[pathname]
      return next
    })
  }, [])

  return (
    <HeaderTabsContext.Provider
      value={{ entriesByPath, setTabCounts, clearTabCounts }}
    >
      {children}
    </HeaderTabsContext.Provider>
  )
}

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
  const lastSubmittedRef = useRef<{
    pathname: string
    counts: HeaderTabCounts
    tone: HeaderTabCountTone
  } | null>(null)

  const normalized = normalizeCounts(counts)

  useEffect(() => {
    if (!setTabCounts) return
    const prev = lastSubmittedRef.current
    if (
      prev &&
      prev.pathname === pathname &&
      prev.tone === tone &&
      areCountsEqual(prev.counts, normalized)
    ) {
      return
    }
    lastSubmittedRef.current = { pathname, counts: normalized, tone }
    setTabCounts(pathname, normalized, tone)
  })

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
