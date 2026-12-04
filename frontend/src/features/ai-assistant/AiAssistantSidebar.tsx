import { useEffect, useMemo, useState } from 'react'
import { RiCloseLine } from '@remixicon/react'
import { useNavigate } from 'react-router-dom'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { RightSidebarShell } from '@/components/shared/RightSidebarShell'
import { SidebarCalendarCard } from '@/components/shared/SidebarCalendarCard'
import { Button } from '@/components/ui/button'
import { buildStudentScheduleEvents } from '@/features/ai-assistant/ai-assistant-data'
import { AiChatPanel } from '@/features/ai-assistant/AiChatPanel'
import {
  STUDENT_STORE_UPDATED_EVENT,
  loadStudentUpcomingItems,
} from '@/features/student/student-store'
import type { CalendarEvent } from '@/lib/calendar'
import { ROUTES } from '@/routes/paths'

interface AiAssistantSidebarProps {
  open: boolean
  isDesktop: boolean
  onOpenChange: (open: boolean) => void
  aiCanSeePage?: boolean
  onToggleAiCanSeePage?: () => void
}

export function AiAssistantSidebar({
  open,
  isDesktop,
  onOpenChange,
  aiCanSeePage = true,
  onToggleAiCanSeePage,
}: AiAssistantSidebarProps) {
  const navigate = useNavigate()
  const [today] = useState(() => new Date())
  const [upcomingItems, setUpcomingItems] = useState(loadStudentUpcomingItems)

  useEffect(() => {
    const syncStore = () => setUpcomingItems(loadStudentUpcomingItems())
    window.addEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const studentCalendarEvents = useMemo<CalendarEvent[]>(() => {
    const baseEvents = buildStudentScheduleEvents(today)
    const userEvents: CalendarEvent[] = upcomingItems
      .filter((item) => !item.completed)
      .map((item) => ({
        id: item.id,
        dateKey: item.dateKey,
        title: item.title,
        timeLabel: item.timeLabel,
        category: item.kind,
        route: item.route ?? `${ROUTES.student.dashboard}?tab=enrolled`,
      }))
    return [...baseEvents, ...userEvents]
  }, [today, upcomingItems])

  const handleNavigateRoute = (route: string) => {
    navigate(route)
    if (!isDesktop) {
      onOpenChange(false)
    }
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
    <div className="flex size-full flex-col gap-2 overflow-y-auto bg-sidebar text-sidebar-foreground">
      <SidebarCalendarCard
        collapsible
        storageKey="skilltrack-student-sidebar-calendar-open"
        defaultOpen
        title="Study Calendar"
        events={studentCalendarEvents}
        onNavigateEvent={handleNavigateRoute}
        emptyDateText="No study sessions scheduled for this date."
        headerEndSlot={mobileCloseButton}
      />

      <AiChatPanel
        variant="sidebar"
        aiCanSeePage={aiCanSeePage}
        onToggleAiCanSeePage={onToggleAiCanSeePage}
        onNavigateRoute={() => {
          if (!isDesktop) {
            onOpenChange(false)
          }
        }}
      />
    </div>
  )

  return (
    <RightSidebarShell
      open={open}
      isDesktop={isDesktop}
      onOpenChange={onOpenChange}
      ariaLabel="Student calendar and AI assistant sidebar"
      sheetTitle="Calendar & Skill-Track AI"
      sheetDescription="View upcoming study milestones and ask context-aware questions about courses, roles, skills, and workflows."
    >
      {panelContent}
    </RightSidebarShell>
  )
}
