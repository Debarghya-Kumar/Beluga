import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { cn } from 'cn'
import { useLocation } from 'react-router-dom'

type BarPhase = 'idle' | 'starting' | 'active' | 'completing' | 'fading'

interface BarState {
  phase: BarPhase
  progress: number
  instant: boolean
  startedAt: number
  runId: number
}

const INITIAL_BAR_STATE: BarState = {
  phase: 'idle',
  progress: 0,
  instant: true,
  startedAt: 0,
  runId: 0,
}

const MIN_VISIBLE_MS = 180
const COMPLETE_HOLD_MS = 220
const FADE_DURATION_MS = 220
const TRICKLE_INTERVAL_MS = 160
const MAX_PENDING_PROGRESS = 86

type AdjustPendingCount = (delta: 1 | -1) => void

const RouteProgressContext = createContext<AdjustPendingCount | null>(null)

interface RouteProgressBarProps {
  routeKey: string
  isPending?: boolean
}

/**
 * Flush top-edge viewport progress bar for portal navigations and suspended route loads.
 */
export function RouteProgressBar({
  routeKey,
  isPending = false,
}: RouteProgressBarProps) {
  const [barState, setBarState] = useState<BarState>(INITIAL_BAR_STATE)
  const prevRouteKeyRef = useRef(routeKey)

  useEffect(() => {
    const routeChanged = prevRouteKeyRef.current !== routeKey
    if (!routeChanged && !isPending) {
      return
    }

    const frameId = requestAnimationFrame(() => {
      prevRouteKeyRef.current = routeKey
      setBarState((prev) => {
        const needsPendingStart =
          isPending && prev.phase !== 'starting' && prev.phase !== 'active'
        if (!routeChanged && !needsPendingStart) {
          return prev
        }
        return {
          phase: 'starting',
          progress: 0,
          instant: true,
          startedAt: 0,
          runId: prev.runId + 1,
        }
      })
    })

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [routeKey, isPending])

  useEffect(() => {
    if (barState.phase === 'idle') {
      return
    }

    if (barState.phase === 'starting') {
      const frameId = requestAnimationFrame(() => {
        setBarState((prev) =>
          prev.phase === 'starting'
            ? {
                ...prev,
                phase: 'active',
                progress: isPending ? 26 : 38,
                instant: false,
                startedAt: performance.now(),
              }
            : prev
        )
      })
      return () => cancelAnimationFrame(frameId)
    }

    if (barState.phase === 'active') {
      const trickleId = setInterval(() => {
        setBarState((prev) => {
          if (prev.phase !== 'active') {
            return prev
          }
          const step = Math.max(
            1.2,
            (MAX_PENDING_PROGRESS - prev.progress) * 0.22
          )
          return {
            ...prev,
            progress: Math.min(MAX_PENDING_PROGRESS, prev.progress + step),
          }
        })
      }, TRICKLE_INTERVAL_MS)

      if (isPending) {
        return () => clearInterval(trickleId)
      }

      const elapsed = performance.now() - barState.startedAt
      const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed)
      const finishTimer = setTimeout(() => {
        setBarState((prev) =>
          prev.phase === 'active'
            ? { ...prev, phase: 'completing', progress: 100, instant: false }
            : prev
        )
      }, remaining)

      return () => {
        clearInterval(trickleId)
        clearTimeout(finishTimer)
      }
    }

    if (barState.phase === 'completing') {
      const timer = setTimeout(() => {
        setBarState((prev) =>
          prev.phase === 'completing' ? { ...prev, phase: 'fading' } : prev
        )
      }, COMPLETE_HOLD_MS)
      return () => clearTimeout(timer)
    }

    if (barState.phase === 'fading') {
      const timer = setTimeout(() => {
        setBarState((prev) =>
          prev.phase === 'fading'
            ? { ...prev, phase: 'idle', progress: 0, instant: true }
            : prev
        )
      }, FADE_DURATION_MS)
      return () => clearTimeout(timer)
    }
  }, [barState.phase, barState.runId, barState.startedAt, isPending])

  const visible =
    barState.phase === 'starting' ||
    barState.phase === 'active' ||
    barState.phase === 'completing'

  return (
    <div
      role="progressbar"
      aria-label="Page loading progress"
      aria-hidden={!visible}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(barState.progress)}
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] transition-opacity duration-200 ease-out motion-reduce:transition-none',
        visible ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div
        className={cn(
          'relative h-full bg-primary shadow-[0_0_8px_var(--primary)] motion-reduce:transition-none',
          barState.instant
            ? 'transition-none'
            : 'transition-[width] duration-200 ease-out'
        )}
        style={{ width: `${barState.progress}%` }}
      >
        <span className="absolute inset-y-0 right-0 w-16 bg-linear-to-r from-transparent to-white/40" />
      </div>
    </div>
  )
}

interface RouteProgressProviderProps {
  children: ReactNode
}

/**
 * Provides route suspense tracking and renders the flush top progress bar across role pages.
 */
export function RouteProgressProvider({ children }: RouteProgressProviderProps) {
  const { pathname, search } = useLocation()
  const [pendingCount, setPendingCount] = useState(0)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const adjustPendingCount = useCallback<AdjustPendingCount>((delta) => {
    if (!mountedRef.current) {
      return
    }
    setPendingCount((count) => Math.max(0, count + delta))
  }, [])

  const activeTab = new URLSearchParams(search).get('tab')
  const routeKey = activeTab ? `${pathname}?tab=${activeTab}` : pathname

  return (
    <RouteProgressContext.Provider value={adjustPendingCount}>
      <RouteProgressBar routeKey={routeKey} isPending={pendingCount > 0} />
      {children}
    </RouteProgressContext.Provider>
  )
}

interface RouteSuspenseFallbackProps {
  children: ReactNode
}

/**
 * Wraps a Suspense fallback so the top progress bar stays active while a lazy route loads.
 */
export function RouteSuspenseFallback({
  children,
}: RouteSuspenseFallbackProps) {
  const adjustPendingCount = useContext(RouteProgressContext)

  useEffect(() => {
    if (!adjustPendingCount) {
      return
    }

    let didIncrement = false
    const startTimer = setTimeout(() => {
      didIncrement = true
      adjustPendingCount(1)
    }, 0)

    return () => {
      clearTimeout(startTimer)
      if (didIncrement) {
        setTimeout(() => {
          adjustPendingCount(-1)
        }, 0)
      }
    }
  }, [adjustPendingCount])

  return <>{children}</>
}
