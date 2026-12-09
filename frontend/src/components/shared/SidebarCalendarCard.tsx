import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react'
import {
  RiArrowDownSLine,
  RiArrowRightUpLine,
  RiArrowUpSLine,
  RiCalendarEventLine,
} from '@remixicon/react'
import { cn } from 'cn'
import { AnimatePresence, motion } from 'framer-motion'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Button } from '@/components/ui/button'
import { Calendar, CalendarDayButton } from '@/components/ui/calendar'
import {
  formatSelectedDateLabel,
  parseDateKey,
  toDateKey,
  type CalendarEvent,
} from '@/lib/calendar'
import { FAST_TRANSITION } from '@/lib/motion'
import { readStoredBoolean, writeStoredBoolean } from '@/lib/preferences'

function SidebarDayButton({
  className,
  modifiers,
  ...props
}: ComponentProps<typeof CalendarDayButton>) {
  return (
    <CalendarDayButton
      modifiers={modifiers}
      className={cn(
        modifiers.hasEvent &&
          'after:pointer-events-none after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-primary data-[selected-single=true]:after:bg-primary-foreground',
        className,
      )}
      {...props}
    />
  )
}

interface SidebarCalendarCardProps {
  events: CalendarEvent[]
  onNavigateEvent?: (route: string) => void
  emptyDateText?: string
  collapsible?: boolean
  storageKey?: string
  defaultOpen?: boolean
  title?: string
  compact?: boolean
  headerEndSlot?: ReactNode
  className?: string
}

/**
 * Interactive monthly schedule calendar card shared across student and provider sidebars.
 */
export function SidebarCalendarCard({
  events,
  onNavigateEvent,
  emptyDateText = 'No scheduled milestones for this date.',
  collapsible = false,
  storageKey = 'beluga-sidebar-calendar-open',
  defaultOpen = true,
  title = 'Calendar',
  compact = false,
  headerEndSlot,
  className,
}: SidebarCalendarCardProps) {
  const [now, setNow] = useState(() => new Date())
  const todayKey = toDateKey(now)

  useEffect(() => {
    if (!collapsible) return
    const timerId = window.setInterval(() => {
      setNow(new Date())
    }, 15_000)
    return () => window.clearInterval(timerId)
  }, [collapsible])

  const dayDateLabel = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  const timeLabel = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })

  const [open, setOpen] = useState<boolean>(() =>
    collapsible ? readStoredBoolean(storageKey, defaultOpen) : true,
  )
  const [monthCursor, setMonthCursor] = useState(
    () => new Date(now.getFullYear(), now.getMonth(), 1),
  )
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey)

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const evt of events) {
      const list = map.get(evt.dateKey)
      if (list) {
        list.push(evt)
      } else {
        map.set(evt.dateKey, [evt])
      }
    }
    return map
  }, [events])

  const eventDates = useMemo(() => {
    const dates: Date[] = []
    for (const key of eventsByDate.keys()) {
      const parsed = parseDateKey(key)
      if (parsed) dates.push(parsed)
    }
    return dates
  }, [eventsByDate])

  const selectedDate = useMemo(
    () => parseDateKey(selectedDateKey) ?? now,
    [now, selectedDateKey],
  )
  const selectedEvents = eventsByDate.get(selectedDateKey) ?? []

  const selectedDateLabel = useMemo(
    () => formatSelectedDateLabel(selectedDateKey, todayKey),
    [selectedDateKey, todayKey],
  )

  const isViewingCurrentMonth =
    monthCursor.getFullYear() === now.getFullYear() &&
    monthCursor.getMonth() === now.getMonth()

  const jumpToToday = () => {
    setMonthCursor(new Date(now.getFullYear(), now.getMonth(), 1))
    setSelectedDateKey(todayKey)
  }

  const toggleOpen = () => {
    setOpen((prev) => {
      const next = !prev
      if (collapsible) {
        writeStoredBoolean(storageKey, next)
      }
      return next
    })
  }

  const calendarBody = (
    <div
      className={cn(
        'flex flex-col',
        compact ? 'gap-2 p-2' : 'gap-2.5 p-2.5',
      )}
    >
      <Calendar
        mode="single"
        selected={selectedDate}
        month={monthCursor}
        onMonthChange={setMonthCursor}
        captionLayout="dropdown"
        startMonth={new Date(now.getFullYear() - 2, 0)}
        endMonth={new Date(now.getFullYear() + 3, 11)}
        modifiers={{ hasEvent: eventDates }}
        components={{ DayButton: SidebarDayButton }}
        onSelect={(date) => {
          if (date) {
            setSelectedDateKey(toDateKey(date))
            setMonthCursor(new Date(date.getFullYear(), date.getMonth(), 1))
          }
        }}
        className={cn(
          'w-full bg-transparent p-0',
          compact ? '[--cell-size:--spacing(6.5)]' : '[--cell-size:--spacing(7)]',
        )}
        classNames={{
          root: 'w-full',
          months: 'relative flex w-full flex-col gap-2',
          month: cn('flex w-full flex-col', compact ? 'gap-2' : 'gap-2.5'),
          week: cn('flex w-full', compact ? 'mt-1' : 'mt-1.5'),
        }}
      />

      <div className="flex flex-col gap-1.5 border-t border-sidebar-border pt-2">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-foreground">
              {selectedDateLabel}
            </span>
            {!isViewingCurrentMonth || selectedDateKey !== todayKey ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={jumpToToday}
                className="h-5 px-1.5 text-[10px] font-medium text-primary hover:text-primary"
              >
                Today
              </Button>
            ) : null}
          </div>
          <span className="text-muted-foreground">
            {selectedEvents.length}{' '}
            {selectedEvents.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        {selectedEvents.length === 0 ? (
          <p className="py-0.5 text-[11px] text-muted-foreground">
            {emptyDateText}
          </p>
        ) : (
          <div
            className={cn(
              'flex flex-col gap-1.5',
              compact && 'max-h-24 overflow-y-auto pr-0.5',
            )}
          >
            {selectedEvents.map((evt) => (
              <Button
                key={evt.id}
                type="button"
                variant="outline"
                onClick={() => {
                  if (evt.route && onNavigateEvent) {
                    onNavigateEvent(evt.route)
                  }
                }}
                className="h-auto w-full flex-col items-stretch justify-start gap-0.5 rounded-md bg-muted/30 px-2 py-1.5 text-left font-normal whitespace-normal hover:bg-muted/60"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-[11px] font-medium text-foreground">
                    {evt.title}
                  </span>
                  {evt.route ? (
                    <RiArrowRightUpLine className="size-3 shrink-0 text-muted-foreground" />
                  ) : null}
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {evt.timeLabel} · {evt.category}
                </span>
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  if (!collapsible) {
    return (
      <div
        className={cn(
          'rounded-lg border border-sidebar-border bg-background text-card-foreground',
          className,
        )}
      >
        {calendarBody}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'shrink-0 overflow-hidden rounded-lg border border-sidebar-border bg-background text-card-foreground',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <RiCalendarEventLine className="size-4 shrink-0 text-primary" />
          {open ? (
            <span className="truncate text-xs font-semibold">{title}</span>
          ) : (
            <span className="truncate text-xs font-medium tabular-nums text-foreground">
              {dayDateLabel} · {timeLabel}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <ActionTooltip
            label={open ? 'Collapse calendar' : 'Expand calendar'}
            side="bottom"
          >
            <Button
              type="button"
              variant="ghost"
              size="xs"
              aria-expanded={open}
              onClick={toggleOpen}
              className="text-muted-foreground hover:text-foreground"
            >
              {open ? <RiArrowUpSLine /> : <RiArrowDownSLine />}
              <span>{open ? 'Hide' : 'Show'}</span>
            </Button>
          </ActionTooltip>
          {headerEndSlot}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key={`${storageKey}-content`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={FAST_TRANSITION}
            className="overflow-hidden border-t border-sidebar-border"
          >
            {calendarBody}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
