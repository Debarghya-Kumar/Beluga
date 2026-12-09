import type { ReactElement } from 'react'

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface ActionTooltipProps {
  label: string
  children: ReactElement
  side?: 'top' | 'right' | 'bottom' | 'left'
}

export function ActionTooltip({
  label,
  children,
  side = 'top',
}: ActionTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  )
}
