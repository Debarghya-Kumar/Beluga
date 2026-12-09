import {
  Suspense,
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { motion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'

import { AiChatProvider } from '@/components/ai-chat-provider'
import { AppSidebar } from '@/components/app-sidebar'
import { HeaderTabsProvider } from '@/components/header-tabs-provider'
import { DashboardSkeleton } from '@/components/shared/DashboardSkeleton'
import { GeminiViewportOverlay } from '@/components/shared/GeminiViewportOverlay'
import {
  RouteProgressProvider,
  RouteSuspenseFallback,
} from '@/components/shared/RouteProgressBar'
import { SiteHeader } from '@/components/site-header'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AdminActivitySidebar } from '@/features/admin/sidebar/AdminActivitySidebar'
import { AiAssistantSidebar } from '@/features/ai-assistant/AiAssistantSidebar'
import { ProviderActivitySidebar } from '@/features/provider/sidebar/ProviderActivitySidebar'
import { useAiChat } from '@/hooks/useAiChat'
import { FAST_TRANSITION } from '@/lib/motion'
import { readStoredBoolean, writeStoredBoolean } from '@/lib/utils'
import {
  getRoleFromPathname,
  type DashboardRoleKey,
} from '@/routes/navigation'

interface LayoutProps {
  children?: ReactNode
}

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)'
const AI_VIEW_STORAGE_KEY = 'skilltrack-ai-can-see-page'

function getRightSidebarStorageKey(role: DashboardRoleKey): string {
  return `skilltrack-right-sidebar-${role}-open`
}

function readInitialRightSidebarMap(
  initialDesktop: boolean,
): Record<DashboardRoleKey, boolean> {
  if (!initialDesktop) {
    return { student: false, provider: false, admin: false }
  }
  return {
    student: readStoredBoolean(getRightSidebarStorageKey('student'), true),
    provider: readStoredBoolean(getRightSidebarStorageKey('provider'), true),
    admin: readStoredBoolean(getRightSidebarStorageKey('admin'), true),
  }
}

function subscribeDesktopMedia(callback: () => void) {
  const mql = window.matchMedia(DESKTOP_MEDIA_QUERY)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches
}

function getDesktopServerSnapshot() {
  return true
}

function AppLayoutShell({ children }: LayoutProps) {
  const { pathname } = useLocation()
  const activeRole = getRoleFromPathname(pathname)
  const { isThinking: aiThinking } = useAiChat()
  const isDesktop = useSyncExternalStore(
    subscribeDesktopMedia,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  )
  const [rightSidebarByRole, setRightSidebarByRole] = useState<
    Record<DashboardRoleKey, boolean>
  >(() => {
    const isInitialDesktop =
      typeof window !== 'undefined'
        ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches
        : true
    return readInitialRightSidebarMap(isInitialDesktop)
  })
  const aiOpen = rightSidebarByRole[activeRole]
  const [aiCanSeePage, setAiCanSeePageState] = useState<boolean>(() =>
    readStoredBoolean(AI_VIEW_STORAGE_KEY, true),
  )

  const setAiOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setRightSidebarByRole((prev) => {
      const current = prev[activeRole]
      const resolved = typeof next === 'function' ? next(current) : next
      if (isDesktop) {
        writeStoredBoolean(getRightSidebarStorageKey(activeRole), resolved)
      }
      return { ...prev, [activeRole]: resolved }
    })
  }

  const toggleAiCanSeePage = () => {
    setAiCanSeePageState((prev) => {
      const next = !prev
      writeStoredBoolean(AI_VIEW_STORAGE_KEY, next)
      return next
    })
  }

  const hasAiSidebar = activeRole === 'student'
  const isAiWatchingPage = hasAiSidebar && aiOpen && aiCanSeePage

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === 'i' &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        setRightSidebarByRole((prev) => {
          const next = !prev[activeRole]
          if (isDesktop) {
            writeStoredBoolean(getRightSidebarStorageKey(activeRole), next)
          }
          return { ...prev, [activeRole]: next }
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeRole, isDesktop])

  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 72)',
          '--right-sidebar-width': 'calc(var(--spacing) * 80)',
          '--header-height': 'calc(var(--spacing) * 12)',
        } as CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset className={isDesktop && aiOpen ? 'min-w-0 lg:mr-0!' : 'min-w-0'}>
        {hasAiSidebar ? (
          <GeminiViewportOverlay
            active={isAiWatchingPage}
            thinking={aiThinking}
          />
        ) : null}
        <HeaderTabsProvider>
          <SiteHeader
            aiOpen={aiOpen}
            onToggleAi={() => setAiOpen((prev) => !prev)}
            showAiViewBadge={hasAiSidebar && aiOpen}
            aiCanSeePage={aiCanSeePage}
            aiThinking={aiThinking}
            onToggleAiCanSeePage={hasAiSidebar ? toggleAiCanSeePage : undefined}
          />
          <div className="flex flex-1 flex-col">
            <div className="@container/main mx-auto flex w-full max-w-7xl flex-1 flex-col gap-2">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={FAST_TRANSITION}
                className="flex flex-1 flex-col gap-4 py-4 md:gap-6 md:py-6"
              >
                <Suspense
                  fallback={
                    <RouteSuspenseFallback>
                      <DashboardSkeleton />
                    </RouteSuspenseFallback>
                  }
                >
                  {children ?? <Outlet />}
                </Suspense>
              </motion.div>
            </div>
          </div>
        </HeaderTabsProvider>
      </SidebarInset>
      {activeRole === 'provider' ? (
        <ProviderActivitySidebar
          open={aiOpen}
          isDesktop={isDesktop}
          onOpenChange={setAiOpen}
        />
      ) : activeRole === 'admin' ? (
        <AdminActivitySidebar
          open={aiOpen}
          isDesktop={isDesktop}
          onOpenChange={setAiOpen}
        />
      ) : (
        <AiAssistantSidebar
          open={aiOpen}
          isDesktop={isDesktop}
          onOpenChange={setAiOpen}
          aiCanSeePage={aiCanSeePage}
          onToggleAiCanSeePage={toggleAiCanSeePage}
        />
      )}
    </SidebarProvider>
  )
}

export function AppLayout({ children }: LayoutProps) {
  return (
    <RouteProgressProvider>
      <AiChatProvider>
        <AppLayoutShell>{children}</AppLayoutShell>
      </AiChatProvider>
    </RouteProgressProvider>
  )
}
