import { useCallback, useState, type ReactNode } from 'react'

import {
  HeaderTabsContext,
  type HeaderTabCountEntry,
  type HeaderTabCountTone,
  type HeaderTabCounts,
} from '@/context/HeaderTabsContext'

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
      setEntriesByPath((prev) => ({
        ...prev,
        [pathname]: { counts, tone },
      }))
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
