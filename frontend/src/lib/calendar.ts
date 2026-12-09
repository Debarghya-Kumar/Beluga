export interface CalendarEvent {
  id: string
  dateKey: string // YYYY-MM-DD
  title: string
  timeLabel: string
  category: string
  route?: string
}

export interface CalendarGridCell {
  date: Date
  dateKey: string
  inCurrentMonth: boolean
}

export const WEEKDAY_SHORT_LABELS = [
  'Su',
  'Mo',
  'Tu',
  'We',
  'Th',
  'Fr',
  'Sa',
] as const

export function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parses a YYYY-MM-DD key strictly in local calendar time to avoid UTC day-shift bugs.
 */
export function parseDateKey(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return undefined
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const candidate = new Date(year, month - 1, day)
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return undefined
  }
  return candidate
}

export function addDaysToDateKey(base: Date, offsetDays: number): string {
  const copy = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate() + offsetDays,
  )
  return toDateKey(copy)
}

/**
 * Generates a 6-row (42-cell) calendar grid starting Sunday for a given month.
 */
export function buildMonthGrid(monthCursor: Date): CalendarGridCell[] {
  const year = monthCursor.getFullYear()
  const month = monthCursor.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const startDayOfWeek = firstOfMonth.getDay()
  const gridStart = new Date(year, month, 1 - startDayOfWeek)

  const cells: CalendarGridCell[] = []
  for (let i = 0; i < 42; i += 1) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    )
    cells.push({
      date: cellDate,
      dateKey: toDateKey(cellDate),
      inCurrentMonth: cellDate.getMonth() === month,
    })
  }
  return cells
}

export function formatSelectedDateLabel(
  selectedDateKey: string,
  todayKey: string,
): string {
  if (selectedDateKey === todayKey) return 'Today'
  const parsed = new Date(`${selectedDateKey}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return selectedDateKey
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}
