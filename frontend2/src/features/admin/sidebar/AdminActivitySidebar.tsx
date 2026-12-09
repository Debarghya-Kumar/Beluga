import { useEffect, useMemo, useState } from 'react'
import {
  RiAddLine,
  RiAlertLine,
  RiArrowRightUpLine,
  RiCalendarCheckLine,
  RiCloseLine,
} from '@remixicon/react'
import { useNavigate } from 'react-router-dom'
import { cn } from 'cn'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { RightSidebarShell } from '@/components/shared/RightSidebarShell'
import { SidebarCalendarCard } from '@/components/shared/SidebarCalendarCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { ADMIN_STORE_UPDATED_EVENT } from '@/features/admin/admin-data'
import {
  buildAdminCalendarEvents,
  type AdminTaskItem,
} from '@/features/admin/sidebar/admin-sidebar-data'
import { buildDynamicAdminQueueTasks } from '@/features/shared/platform-sync'

interface AdminActivitySidebarProps {
  open: boolean
  isDesktop: boolean
  onOpenChange: (open: boolean) => void
}

export function AdminActivitySidebar({
  open,
  isDesktop,
  onOpenChange,
}: AdminActivitySidebarProps) {
  const navigate = useNavigate()
  const [today] = useState(() => new Date())
  const [storeRevision, setStoreRevision] = useState(0)
  const [customTasks, setCustomTasks] = useState<AdminTaskItem[]>([])
  const [completedDynamicIds, setCompletedDynamicIds] = useState<string[]>([])
  const [dismissedIds, setDismissedIds] = useState<string[]>([])
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [showAddInput, setShowAddInput] = useState(false)

  useEffect(() => {
    const syncStore = () => setStoreRevision((prev) => prev + 1)
    window.addEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const tasks = useMemo(() => {
    void storeRevision
    const dynamicTasks = buildDynamicAdminQueueTasks().map((task) => ({
      ...task,
      completed: completedDynamicIds.includes(task.id),
    }))
    return [...customTasks, ...dynamicTasks].filter(
      (task) => !dismissedIds.includes(task.id),
    )
  }, [completedDynamicIds, customTasks, dismissedIds, storeRevision])

  const events = useMemo(() => buildAdminCalendarEvents(today), [today])

  const sortedTasks = useMemo(
    () =>
      [...tasks].sort((a, b) => Number(a.completed) - Number(b.completed)),
    [tasks],
  )
  const pendingCount = tasks.filter((task) => !task.completed).length

  const navigateFromSidebar = (route: string) => {
    navigate(route)
    if (!isDesktop) {
      onOpenChange(false)
    }
  }

  const toggleTask = (id: string) => {
    const isCustom = customTasks.some((task) => task.id === id)
    if (isCustom) {
      setCustomTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, completed: !task.completed } : task,
        ),
      )
      return
    }
    setCompletedDynamicIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const dismissTask = (id: string) => {
    const isCustom = customTasks.some((task) => task.id === id)
    if (isCustom) {
      setCustomTasks((prev) => prev.filter((task) => task.id !== id))
      return
    }
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const handleAddTask = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = newTaskTitle.trim()
    if (!trimmed) return
    const created: AdminTaskItem = {
      id: `adm-task-${Date.now()}`,
      title: trimmed,
      detail: 'Added admin task',
      dueLabel: 'Upcoming',
      priority: 'normal',
      completed: false,
    }
    setCustomTasks((prev) => [created, ...prev])
    setNewTaskTitle('')
    setShowAddInput(false)
    toast.success('Added admin task.')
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
        storageKey="skilltrack-admin-sidebar-calendar-open"
        defaultOpen
        title="Moderation Calendar"
        events={events}
        onNavigateEvent={navigateFromSidebar}
        emptyDateText="No moderation reviews scheduled for this date."
        headerEndSlot={mobileCloseButton}
      />

      <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              <RiCalendarCheckLine className="size-3.5 text-primary" />
              <span className="text-xs font-semibold">Upcoming Tasks</span>
              {pendingCount > 0 ? (
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                  {pendingCount}
                </Badge>
              ) : null}
            </div>

            <ActionTooltip label="Add upcoming admin task" side="bottom">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setShowAddInput((prev) => !prev)}
                aria-expanded={showAddInput}
                aria-label="Add upcoming admin task"
              >
                <RiAddLine className="size-3.5" />
              </Button>
            </ActionTooltip>
          </div>

          {showAddInput ? (
            <form
              onSubmit={handleAddTask}
              className="flex items-center gap-1.5 rounded-lg border border-sidebar-border bg-background p-2"
            >
              <Input
                type="text"
                value={newTaskTitle}
                onChange={(event) => setNewTaskTitle(event.target.value)}
                placeholder="New moderation task..."
                aria-label="New moderation task"
                className="h-7 flex-1 text-xs md:text-xs"
              />
              <Button
                type="submit"
                size="xs"
                disabled={!newTaskTitle.trim()}
              >
                Add
              </Button>
            </form>
          ) : null}

          {sortedTasks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-sidebar-border bg-background p-4 text-center text-xs text-muted-foreground">
              All upcoming admin tasks cleared.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {sortedTasks.map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    'flex flex-col gap-1.5 rounded-lg border bg-background p-2.5 text-xs text-card-foreground transition-colors',
                    task.completed
                      ? 'border-sidebar-border/60 opacity-65'
                      : 'border-sidebar-border',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                      <ActionTooltip
                        label={
                          task.completed ? 'Mark incomplete' : 'Mark completed'
                        }
                        side="left"
                      >
                        <Checkbox
                          checked={task.completed}
                          onCheckedChange={() => toggleTask(task.id)}
                          aria-label={
                            task.completed
                              ? `Mark ${task.title} incomplete`
                              : `Mark ${task.title} complete`
                          }
                          className="mt-0.5"
                        />
                      </ActionTooltip>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {task.priority === 'urgent' && !task.completed ? (
                            <RiAlertLine className="size-3.5 shrink-0 text-destructive" />
                          ) : null}
                          <span
                            className={cn(
                              'truncate font-semibold text-foreground',
                              task.completed && 'line-through text-muted-foreground',
                            )}
                          >
                            {task.title}
                          </span>
                        </div>
                        <p className="mt-0.5 leading-relaxed text-[11px] text-muted-foreground">
                          {task.detail}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <span className="text-[10px] text-muted-foreground">
                        {task.dueLabel}
                      </span>
                      <ActionTooltip label="Remove task" side="left">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => dismissTask(task.id)}
                          aria-label={`Remove ${task.title}`}
                          className="size-5 text-muted-foreground hover:text-foreground"
                        >
                          <RiCloseLine />
                        </Button>
                      </ActionTooltip>
                    </div>
                  </div>

                  {task.route ? (
                    <div className="flex items-center justify-end pt-0.5">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => {
                          if (task.route) navigateFromSidebar(task.route)
                        }}
                      >
                        Open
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
      ariaLabel="Admin calendar and upcoming tasks"
      sheetTitle="Calendar & Tasks"
      sheetDescription="View moderation schedule milestones and manage upcoming admin tasks."
    >
      {panelContent}
    </RightSidebarShell>
  )
}
