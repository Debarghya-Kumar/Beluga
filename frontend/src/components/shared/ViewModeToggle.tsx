import { RiLayoutGridLine, RiListUnordered } from '@remixicon/react'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export type ListingViewMode = 'grid' | 'list'

interface ViewModeToggleProps {
  value: ListingViewMode
  onChange: (mode: ListingViewMode) => void
  ariaLabel?: string
}

export function ViewModeToggle({
  value,
  onChange,
  ariaLabel = 'Switch layout view',
}: ViewModeToggleProps) {
  return (
    <ToggleGroup
      value={[value]}
      onValueChange={(next) => {
        const picked = next.find((item) => item !== value) ?? next[0]
        if (picked === 'grid' || picked === 'list') {
          onChange(picked)
        }
      }}
      variant="outline"
      size="sm"
      spacing={0}
      aria-label={ariaLabel}
    >
      <ActionTooltip label="Grid view">
        <ToggleGroupItem value="grid" aria-label="Grid view">
          <RiLayoutGridLine />
        </ToggleGroupItem>
      </ActionTooltip>
      <ActionTooltip label="List view">
        <ToggleGroupItem value="list" aria-label="List view">
          <RiListUnordered />
        </ToggleGroupItem>
      </ActionTooltip>
    </ToggleGroup>
  )
}
