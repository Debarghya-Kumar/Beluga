import { useMemo, useState } from 'react'
import {
  RiAddLine,
  RiArrowRightUpLine,
  RiCalendarCheckLine,
  RiDeleteBinLine,
} from '@remixicon/react'
import { useNavigate } from 'react-router-dom'
import { cn } from 'cn'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { DatePicker } from '@/components/shared/DatePicker'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type {
  StudentUpcomingItem,
  UpcomingEventKind,
} from '@/features/student/dashboard/student-dashboard-data'
import { addDaysToDateKey, toDateKey } from '@/lib/calendar'

const UPCOMING_KINDS: ReadonlyArray<UpcomingEventKind> = [
  'Exam',
  'Quiz',
  'Assessment',
  'Deadline',
]

function formatCountdownLabel(dateKey: string, todayKey: string): string {
  const target = new Date(`${dateKey}T00:00:00`)
  const today = new Date(`${todayKey}T00:00:00`)
  if (Number.isNaN(target.getTime()) || Number.isNaN(today.getTime())) {
    return dateKey
  }
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000)
  const shortDate = target.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
  if (diffDays < 0) return `${shortDate} · Past due`
  if (diffDays === 0) return `${shortDate} · Today`
  if (diffDays === 1) return `${shortDate} · Tomorrow`
  return `${shortDate} · In ${diffDays}d`
}

interface UpcomingScheduleCardProps {
  items: StudentUpcomingItem[]
  onAddItem: (item: Omit<StudentUpcomingItem, 'id'>) => void
  onToggleComplete: (id: string) => void
  onRemoveItem: (id: string) => void
}

export function UpcomingScheduleCard({
  items,
  onAddItem,
  onToggleComplete,
  onRemoveItem,
}: UpcomingScheduleCardProps) {
  const navigate = useNavigate()
  const [today] = useState(() => new Date())
  const todayKey = toDateKey(today)

  const [addOpen, setAddOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [courseOrContext, setCourseOrContext] = useState('')
  const [kind, setKind] = useState<UpcomingEventKind>('Exam')
  const [dateKey, setDateKey] = useState(() => addDaysToDateKey(today, 3))
  const [timeLabel, setTimeLabel] = useState('07:00 PM')
  const [pendingRemoveItem, setPendingRemoveItem] =
    useState<StudentUpcomingItem | null>(null)

  const sortedItems = useMemo(
    () =>
      [...items].sort((a, b) => {
        if (Boolean(a.completed) !== Boolean(b.completed)) {
          return a.completed ? 1 : -1
        }
        return a.dateKey.localeCompare(b.dateKey)
      }),
    [items],
  )

  const pendingCount = items.filter((item) => !item.completed).length
  const completedCount = items.length - pendingCount

  const resetForm = () => {
    setTitle('')
    setCourseOrContext('')
    setKind('Exam')
    setDateKey(addDaysToDateKey(today, 3))
    setTimeLabel('07:00 PM')
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle || !dateKey) {
      toast.error('Please enter a title and date for the upcoming item.')
      return
    }
    onAddItem({
      title: cleanTitle,
      courseOrContext: courseOrContext.trim() || 'Personal Study Goal',
      kind,
      dateKey,
      timeLabel: timeLabel.trim() || 'Scheduled',
    })
    resetForm()
    setAddOpen(false)
  }

  return (
    <>
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiCalendarCheckLine className="size-4 text-primary" />
            Upcoming
          </CardTitle>
          <CardDescription>
            {pendingCount} {pendingCount === 1 ? 'exam or deadline' : 'exams & deadlines'}
            {completedCount > 0 ? ` · ${completedCount} done` : ''}
          </CardDescription>
          <CardAction>
            <ActionTooltip label="Add exam, quiz, or deadline">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAddOpen(true)}
              >
                <RiAddLine />
                <span>Add</span>
              </Button>
            </ActionTooltip>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col pt-1">
          {sortedItems.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center">
              <p className="text-sm font-medium">No upcoming exams or deadlines</p>
              <p className="text-xs text-muted-foreground">
                Add exams, quizzes, or study checkpoints to stay ahead.
              </p>
            </div>
          ) : (
            <div className="flex h-48 flex-col gap-2 overflow-y-auto pr-1">
              {sortedItems.map((item) => {
                const isDone = Boolean(item.completed)
                const isExam = item.kind === 'Exam' && !isDone

                return (
                  <div
                    key={item.id}
                    className={cn(
                      'flex items-start justify-between gap-2.5 rounded-lg border px-3 py-2 transition-colors',
                      isDone
                        ? 'border-border/60 bg-muted/20 opacity-70'
                        : 'bg-background hover:bg-muted/30',
                    )}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <ActionTooltip
                        label={isDone ? 'Mark pending' : 'Mark completed'}
                      >
                        <Checkbox
                          checked={isDone}
                          onCheckedChange={() => onToggleComplete(item.id)}
                          aria-label={
                            isDone
                              ? `Mark ${item.title} as pending`
                              : `Mark ${item.title} as completed`
                          }
                          className="mt-0.5 size-4.5 rounded-full"
                        />
                      </ActionTooltip>

                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              'truncate text-xs font-medium',
                              isDone && 'line-through text-muted-foreground',
                            )}
                          >
                            {item.title}
                          </span>
                          <Badge
                            variant={isExam ? 'default' : 'secondary'}
                            className="h-4.5 px-1.5 text-[10px]"
                          >
                            {item.kind}
                          </Badge>
                        </div>

                        <span className="truncate text-[11px] text-muted-foreground">
                          {item.courseOrContext}
                        </span>

                        <span className="text-[11px] font-medium text-foreground/80 tabular-nums">
                          {formatCountdownLabel(item.dateKey, todayKey)} ·{' '}
                          {item.timeLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5">
                      {item.route ? (
                        <ActionTooltip label="Open related section">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => {
                              if (item.route) navigate(item.route)
                            }}
                            aria-label={`Open ${item.title}`}
                          >
                            <RiArrowRightUpLine className="size-3.5" />
                          </Button>
                        </ActionTooltip>
                      ) : null}
                      <ActionTooltip label="Remove item">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => setPendingRemoveItem(item)}
                          aria-label={`Remove ${item.title}`}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <RiDeleteBinLine className="size-3.5" />
                        </Button>
                      </ActionTooltip>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(pendingRemoveItem)}
        onOpenChange={(open) => {
          if (!open) setPendingRemoveItem(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove scheduled item?</DialogTitle>
            <DialogDescription>
              {pendingRemoveItem
                ? `"${pendingRemoveItem.title}" will be removed from your upcoming schedule.`
                : 'This scheduled item will be removed.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingRemoveItem(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (!pendingRemoveItem) return
                onRemoveItem(pendingRemoveItem.id)
                setPendingRemoveItem(null)
              }}
            >
              Remove Item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Upcoming Exam or Deadline</DialogTitle>
            <DialogDescription>
              Schedule an exam, quiz, mock assessment, or study deadline on your
              dashboard.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="upcoming-title">Title</Label>
              <Input
                id="upcoming-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Kubernetes CKA Mock Exam"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="upcoming-context">Course or Track</Label>
              <Input
                id="upcoming-context"
                value={courseOrContext}
                onChange={(event) => setCourseOrContext(event.target.value)}
                placeholder="e.g. Kubernetes & Cloud-Native Microservices"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[112px_1fr_104px]">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="upcoming-kind">Type</Label>
                <Select
                  value={kind}
                  onValueChange={(value) => {
                    if (value) setKind(value as UpcomingEventKind)
                  }}
                >
                  <SelectTrigger id="upcoming-kind" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {UPCOMING_KINDS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="upcoming-date">Date</Label>
                <DatePicker
                  id="upcoming-date"
                  value={dateKey}
                  onChange={setDateKey}
                  placeholder="Select date"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="upcoming-time">Time</Label>
                <Input
                  id="upcoming-time"
                  value={timeLabel}
                  onChange={(event) => setTimeLabel(event.target.value)}
                  placeholder="07:00 PM"
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add Upcoming Item</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
