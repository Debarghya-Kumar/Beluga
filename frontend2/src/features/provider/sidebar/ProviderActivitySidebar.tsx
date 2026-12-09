import { useEffect, useMemo, useState } from 'react'
import {
  RiAlertLine,
  RiArrowRightUpLine,
  RiCheckDoubleLine,
  RiCloseLine,
  RiNotification3Line,
} from '@remixicon/react'
import { useNavigate } from 'react-router-dom'
import { cn } from 'cn'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { RightSidebarShell } from '@/components/shared/RightSidebarShell'
import { SidebarCalendarCard } from '@/components/shared/SidebarCalendarCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PROVIDER_STORE_UPDATED_EVENT } from '@/features/provider/provider-store'
import { buildProviderScheduleEvents } from '@/features/provider/sidebar/provider-sidebar-data'
import { buildDynamicProviderNotifications } from '@/features/shared/platform-sync'

interface ProviderActivitySidebarProps {
  open: boolean
  isDesktop: boolean
  onOpenChange: (open: boolean) => void
}

export function ProviderActivitySidebar({
  open,
  isDesktop,
  onOpenChange,
}: ProviderActivitySidebarProps) {
  const navigate = useNavigate()
  const [today] = useState(() => new Date())
  const [storeRevision, setStoreRevision] = useState(0)
  const [readIds, setReadIds] = useState<string[]>([])
  const [dismissedIds, setDismissedIds] = useState<string[]>([])

  useEffect(() => {
    const syncStore = () => setStoreRevision((prev) => prev + 1)
    window.addEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(PROVIDER_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const notifications = useMemo(() => {
    void storeRevision
    return buildDynamicProviderNotifications()
      .filter((item) => !dismissedIds.includes(item.id))
      .map((item) => ({
        ...item,
        unread: item.unread && !readIds.includes(item.id),
      }))
  }, [dismissedIds, readIds, storeRevision])

  const events = useMemo(() => buildProviderScheduleEvents(today), [today])
  const unreadCount = notifications.filter((item) => item.unread).length

  const navigateFromSidebar = (route: string) => {
    navigate(route)
    if (!isDesktop) {
      onOpenChange(false)
    }
  }

  const markRead = (id: string) => {
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const markAllRead = () => {
    setReadIds(notifications.map((item) => item.id))
  }

  const dismissNotification = (id: string) => {
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const mobileCloseButton = !isDesktop ? (
    <ActionTooltip label="Close sidebar" side="bottom">
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        onClick={() => onOpenChange(false)}
        aria-label="Close sidebar"
      >
        <RiCloseLine className="size-3.5" />
      </Button>
    </ActionTooltip>
  ) : null

  const panelContent = (
    <div className="flex size-full flex-col gap-3 overflow-y-auto bg-sidebar text-sidebar-foreground">
      <SidebarCalendarCard
        collapsible
        storageKey="skilltrack-provider-sidebar-calendar-open"
        defaultOpen
        title="Schedule Calendar"
        events={events}
        onNavigateEvent={navigateFromSidebar}
        emptyDateText="No scheduled milestones for this date."
        headerEndSlot={mobileCloseButton}
      />

      <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              <RiNotification3Line className="size-3.5 text-primary" />
              <span className="text-xs font-semibold">
                Important Notifications
              </span>
              {unreadCount > 0 ? (
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                  {unreadCount}
                </Badge>
              ) : null}
            </div>

            {unreadCount > 0 ? (
              <ActionTooltip label="Mark all notifications read" side="bottom">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={markAllRead}
                  aria-label="Mark all notifications read"
                >
                  <RiCheckDoubleLine className="size-3.5" />
                </Button>
              </ActionTooltip>
            ) : null}
          </div>

          {notifications.length === 0 ? (
            <div className="rounded-lg border border-dashed border-sidebar-border bg-background p-4 text-center text-xs text-muted-foreground">
              All notifications cleared.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    'flex flex-col gap-1.5 rounded-lg border bg-background p-2.5 text-xs text-card-foreground transition-colors',
                    item.unread
                      ? 'border-sidebar-border'
                      : 'border-sidebar-border/60 opacity-85',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      {item.priority === 'urgent' ? (
                        <RiAlertLine className="size-3.5 shrink-0 text-destructive" />
                      ) : (
                        <span
                          aria-hidden="true"
                          className={cn(
                            'size-2 shrink-0 rounded-full',
                            item.unread
                              ? 'bg-primary'
                              : 'bg-muted-foreground/40',
                          )}
                        />
                      )}
                      <span className="truncate font-semibold text-foreground">
                        {item.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <span className="text-[10px] text-muted-foreground">
                        {item.timeAgo}
                      </span>
                      <ActionTooltip label="Dismiss alert" side="left">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => dismissNotification(item.id)}
                          aria-label={`Dismiss ${item.title}`}
                          className="size-5 text-muted-foreground hover:text-foreground"
                        >
                          <RiCloseLine />
                        </Button>
                      </ActionTooltip>
                    </div>
                  </div>

                  <p className="leading-relaxed text-[11px] text-muted-foreground">
                    {item.description}
                  </p>

                  {item.route && item.actionLabel ? (
                    <div className="flex items-center justify-between pt-0.5">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => {
                          markRead(item.id)
                          if (item.route) navigateFromSidebar(item.route)
                        }}
                      >
                        {item.actionLabel}
                        <RiArrowRightUpLine />
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  )

  return (
    <RightSidebarShell
      open={open}
      isDesktop={isDesktop}
      onOpenChange={onOpenChange}
      ariaLabel="Provider schedule and notifications"
      sheetTitle="Schedule & Alerts"
      sheetDescription="View upcoming course milestones and important provider notifications."
    >
      {panelContent}
    </RightSidebarShell>
  )
}
