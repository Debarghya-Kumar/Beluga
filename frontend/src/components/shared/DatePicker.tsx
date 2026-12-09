import { useState } from 'react'
import { RiArrowDownSLine, RiCalendarLine } from '@remixicon/react'
import { cn } from 'cn'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { parseDateKey, toDateKey } from '@/lib/calendar'

interface DatePickerProps {
  id?: string
  value: string
  onChange: (dateKey: string) => void
  placeholder?: string
  ariaInvalid?: boolean
  disabled?: boolean
  disableFuture?: boolean
  fromYear?: number
  toYear?: number
  className?: string
}

/**
 * Modern shadcn Date Picker using Popover and Calendar with month/year dropdowns.
 */
export function DatePicker({
  id,
  value,
  onChange,
  placeholder = 'Select date',
  ariaInvalid = false,
  disabled = false,
  disableFuture = false,
  fromYear = 1940,
  toYear,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const [popoverContainer, setPopoverContainer] =
    useState<HTMLDivElement | null>(null)
  const [today] = useState(() => new Date())
  const selectedDate = parseDateKey(value)

  const resolvedEndMonth = disableFuture
    ? today
    : new Date(toYear ?? today.getFullYear() + 5, 11)

  const displayLabel = selectedDate
    ? selectedDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : placeholder

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={ariaInvalid}
            data-empty={!selectedDate}
            className={cn(
              'h-8 w-full justify-start gap-2 px-2.5 text-left font-normal data-[empty=true]:text-muted-foreground',
              className,
            )}
          />
        }
      >
        <RiCalendarLine className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate">{displayLabel}</span>
        <RiArrowDownSLine className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div ref={setPopoverContainer}>
          <Calendar
            mode="single"
            selected={selectedDate}
            defaultMonth={selectedDate ?? today}
            captionLayout="dropdown"
            dropdownContainer={popoverContainer}
            startMonth={new Date(fromYear, 0)}
            endMonth={resolvedEndMonth}
            disabled={disableFuture ? { after: today } : undefined}
            onSelect={(date) => {
              if (date) {
                onChange(toDateKey(date))
                setOpen(false)
              }
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
