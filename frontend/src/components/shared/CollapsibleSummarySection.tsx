import { useState, type ReactNode } from 'react'
import { RiArrowDownSLine, RiArrowUpSLine } from '@remixicon/react'
import { cn } from 'cn'
import { AnimatePresence, motion } from 'framer-motion'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Button } from '@/components/ui/button'
import { FAST_TRANSITION } from '@/lib/motion'
import { readStoredBoolean, writeStoredBoolean } from '@/lib/preferences'

interface CollapsibleSummarySectionProps {
  storageKey: string
  title: string
  summary?: string
  defaultOpen?: boolean
  className?: string
  children: ReactNode
}

/**
 * Reusable collapsible container for top summary KPI strips and overview cards.
 */
export function CollapsibleSummarySection({
  storageKey,
  title,
  summary,
  defaultOpen = true,
  className,
  children,
}: CollapsibleSummarySectionProps) {
  const [open, setOpen] = useState<boolean>(() =>
    readStoredBoolean(storageKey, defaultOpen),
  )

  const toggle = () => {
    setOpen((prev) => {
      const next = !prev
      writeStoredBoolean(storageKey, next)
      return next
    })
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-2',
          !open && 'rounded-lg border bg-muted/25 px-3 py-1.5',
        )}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
          <span className="font-medium text-muted-foreground">{title}</span>
          {!open && summary ? (
            <span className="truncate font-medium text-foreground">
              {summary}
            </span>
          ) : null}
        </div>

        <ActionTooltip
          label={
            open
              ? `Collapse ${title.toLowerCase()}`
              : `Expand ${title.toLowerCase()}`
          }
          side="bottom"
        >
          <Button
            type="button"
            variant="ghost"
            size="xs"
            aria-expanded={open}
            onClick={toggle}
            className="text-muted-foreground hover:text-foreground"
          >
            {open ? <RiArrowUpSLine /> : <RiArrowDownSLine />}
            <span>{open ? 'Hide' : 'Show'}</span>
          </Button>
        </ActionTooltip>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key={`${storageKey}-panel`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={FAST_TRANSITION}
            className="-m-0.5 overflow-hidden p-0.5"
          >
            {children}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
