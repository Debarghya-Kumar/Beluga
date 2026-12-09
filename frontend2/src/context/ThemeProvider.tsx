import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'

import {
  DEFAULT_COLOR_PALETTE,
  ThemeContext,
  isColorPaletteId,
  type ColorPaletteId,
  type ResolvedTheme,
  type ThemePreference,
} from './theme-context'

const STORAGE_KEY = 'skilltrack-theme'
const PALETTE_STORAGE_KEY = 'skilltrack-color-palette'
const DARK_QUERY = '(prefers-color-scheme: dark)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

interface ViewTransitionHandle {
  finished: Promise<void>
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionHandle
}

function readStoredTheme(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === 'light' || value === 'dark' || value === 'system') {
      return value
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system'
}

function readStoredPalette(): ColorPaletteId {
  try {
    const value = localStorage.getItem(PALETTE_STORAGE_KEY)
    if (value && isColorPaletteId(value)) {
      return value
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_COLOR_PALETTE
}

function setRootPalette(palette: ColorPaletteId) {
  const root = document.documentElement
  if (palette === DEFAULT_COLOR_PALETTE) {
    delete root.dataset.palette
    return
  }
  root.dataset.palette = palette
}

function suppressTransitionsForTwoFrames(): () => void {
  const root = document.documentElement
  root.classList.add('theme-switching')

  let frameTwo = 0
  const frameOne = window.requestAnimationFrame(() => {
    frameTwo = window.requestAnimationFrame(() => {
      root.classList.remove('theme-switching')
    })
  })

  return () => {
    window.cancelAnimationFrame(frameOne)
    if (frameTwo) {
      window.cancelAnimationFrame(frameTwo)
    }
    root.classList.remove('theme-switching')
  }
}

function getSystemTheme(): ResolvedTheme {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

function setRootTheme(resolved: ResolvedTheme) {
  const root = document.documentElement
  root.classList.toggle('dark', resolved === 'dark')
  root.style.colorScheme = resolved
}

function applyThemeWithoutFlicker(
  resolved: ResolvedTheme,
  suppressTransitions: boolean,
): (() => void) | undefined {
  const root = document.documentElement

  if (!suppressTransitions) {
    setRootTheme(resolved)
    return undefined
  }

  const cleanup = suppressTransitionsForTwoFrames()
  setRootTheme(resolved)

  // Commit updated theme tokens before restoring element transitions.
  void window.getComputedStyle(root).backgroundColor
  if (document.body) {
    void window.getComputedStyle(document.body).backgroundColor
    document.body.animate([{ opacity: 0.92 }, { opacity: 1 }], {
      duration: 180,
      easing: 'ease-out',
    })
  }

  return cleanup
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(readStoredTheme)
  const [palette, setPaletteState] = useState<ColorPaletteId>(readStoredPalette)
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme)
  const prevResolvedRef = useRef<ResolvedTheme | null>(null)
  const prevPaletteRef = useRef<ColorPaletteId | null>(null)
  const skipNextLayoutSyncRef = useRef(false)

  const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme

  useLayoutEffect(() => {
    if (skipNextLayoutSyncRef.current) {
      skipNextLayoutSyncRef.current = false
      prevResolvedRef.current = resolvedTheme
      return undefined
    }

    const hasChanged =
      prevResolvedRef.current !== null &&
      prevResolvedRef.current !== resolvedTheme
    prevResolvedRef.current = resolvedTheme

    return applyThemeWithoutFlicker(resolvedTheme, hasChanged)
  }, [resolvedTheme])

  useLayoutEffect(() => {
    const hasChanged =
      prevPaletteRef.current !== null && prevPaletteRef.current !== palette
    prevPaletteRef.current = palette

    if (!hasChanged) {
      setRootPalette(palette)
      return undefined
    }

    const cleanup = suppressTransitionsForTwoFrames()
    setRootPalette(palette)
    return cleanup
  }, [palette])

  useEffect(() => {
    const mql = window.matchMedia(DARK_QUERY)
    const onChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light')
    }

    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const setTheme = useCallback(
    (nextTheme: ThemePreference) => {
      try {
        if (nextTheme === 'system') {
          localStorage.removeItem(STORAGE_KEY)
        } else {
          localStorage.setItem(STORAGE_KEY, nextTheme)
        }
      } catch {
        // Ignore storage access errors
      }

      const nextResolved: ResolvedTheme =
        nextTheme === 'system' ? getSystemTheme() : nextTheme
      const prefersReducedMotion = window.matchMedia(
        REDUCED_MOTION_QUERY,
      ).matches
      const doc = document as DocumentWithViewTransition

      if (
        nextResolved === resolvedTheme ||
        prefersReducedMotion ||
        typeof doc.startViewTransition !== 'function'
      ) {
        setThemeState(nextTheme)
        return
      }

      const root = document.documentElement
      root.classList.add('theme-switching')

      const transition = doc.startViewTransition(() => {
        skipNextLayoutSyncRef.current = true
        flushSync(() => {
          setThemeState(nextTheme)
        })
        setRootTheme(nextResolved)
        prevResolvedRef.current = nextResolved
      })

      void transition.finished
        .catch(() => {
          // Ignore aborted transitions when rapidly toggling themes
        })
        .finally(() => {
          root.classList.remove('theme-switching')
        })
    },
    [resolvedTheme],
  )

  const setPalette = useCallback((nextPalette: ColorPaletteId) => {
    try {
      if (nextPalette === DEFAULT_COLOR_PALETTE) {
        localStorage.removeItem(PALETTE_STORAGE_KEY)
      } else {
        localStorage.setItem(PALETTE_STORAGE_KEY, nextPalette)
      }
    } catch {
      // Ignore storage access errors
    }

    setPaletteState(nextPalette)
  }, [])

  const contextValue = useMemo(
    () => ({ theme, resolvedTheme, setTheme, palette, setPalette }),
    [theme, resolvedTheme, setTheme, palette, setPalette],
  )

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  )
}
