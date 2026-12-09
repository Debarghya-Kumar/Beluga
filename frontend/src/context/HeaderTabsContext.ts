import { createContext } from 'react'

export type HeaderTabCounts = Record<string, number | undefined>
export type HeaderTabCountTone = 'issue' | 'neutral'

export interface HeaderTabCountEntry {
  counts: HeaderTabCounts
  tone: HeaderTabCountTone
}

export interface HeaderTabsContextValue {
  entriesByPath: Record<string, HeaderTabCountEntry | undefined>
  setTabCounts: (
    pathname: string,
    counts: HeaderTabCounts,
    tone?: HeaderTabCountTone,
  ) => void
  clearTabCounts: (pathname: string) => void
}

export const HeaderTabsContext = createContext<HeaderTabsContextValue | null>(
  null,
)
