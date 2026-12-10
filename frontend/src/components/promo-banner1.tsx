import { useState } from 'react'
import { RiAwardLine, RiCloseLine } from '@remixicon/react'
import { cn } from 'cn'

import { Progress } from '@/components/ui/progress'

export interface PromoBanner1Props {
  threshold?: number
  currentAmount?: number
  rewardLabel?: string
  qualifiedMessage?: string
  defaultVisible?: boolean
  className?: string
}

function PromoBanner1({
  threshold = 3,
  currentAmount = 2,
  rewardLabel = '95% Certification Scholarship',
  qualifiedMessage = 'You have unlocked the 95% Certification Scholarship!',
  defaultVisible = true,
  className,
}: PromoBanner1Props) {
  const [visible, setVisible] = useState(defaultVisible)

  if (!visible) return null

  const safeThreshold = Math.max(threshold, 1)
  const progress = Math.min((currentAmount / safeThreshold) * 100, 100)
  const remaining = Math.max(0, safeThreshold - currentAmount)
  const hasQualified = remaining <= 0

  return (
    <div className={cn('w-full bg-primary text-primary-foreground', className)}>
      <div className="relative container mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-2.5 pr-11 sm:px-12">
        <RiAwardLine className="size-4 shrink-0" aria-hidden="true" />
        {hasQualified ? (
          <p className="text-sm font-medium">{qualifiedMessage}</p>
        ) : (
          <div className="flex items-center gap-3">
            <p className="text-sm">
              Complete{' '}
              <span className="font-semibold">
                {remaining} more {remaining === 1 ? 'course' : 'courses'}
              </span>{' '}
              to unlock <span className="font-semibold">{rewardLabel}</span>
            </p>
            <Progress
              value={progress}
              aria-label={`${rewardLabel} progress`}
              className="hidden h-1.5 w-24 sm:block [&_[data-slot=progress-indicator]]:bg-primary-foreground [&_[data-slot=progress-track]]:h-1.5 [&_[data-slot=progress-track]]:bg-primary-foreground/25"
            />
          </div>
        )}
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Close promotion banner"
          className="absolute right-3 inline-flex size-7 items-center justify-center rounded-md text-primary-foreground/80 transition-colors hover:bg-primary-foreground/15 hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground sm:right-6"
        >
          <RiCloseLine className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export { PromoBanner1 }
