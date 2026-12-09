import { cn } from 'cn'

import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import type {
  HeaderTabCountTone,
  HeaderTabCounts,
} from '@/context/HeaderTabsContext'
import { useResolvedHeaderTabMeta } from '@/hooks/useHeaderTabCounts'
import { PAGE_TABS_BY_PATH } from '@/routes/page-tabs'

interface MobilePageTabsProps {
  pathname: string
  counts?: HeaderTabCounts
  tone?: HeaderTabCountTone
  ariaLabel?: string
  className?: string
}

/**
 * Responsive inline tab strip rendered below the `lg` breakpoint where SiteHeader tabs hide.
 */
export function MobilePageTabs({
  pathname,
  counts,
  tone,
  ariaLabel,
  className,
}: MobilePageTabsProps) {
  const tabsConfig = PAGE_TABS_BY_PATH[pathname]
  const resolvedMeta = useResolvedHeaderTabMeta(pathname)

  if (!tabsConfig || tabsConfig.tabs.length === 0) {
    return null
  }

  const effectiveCounts = counts ?? resolvedMeta.counts
  const effectiveTone = tone ?? resolvedMeta.tone

  return (
    <TabsList
      aria-label={ariaLabel ?? `${tabsConfig.id} sections`}
      className={cn(
        'grid h-auto! w-full grid-cols-2 gap-1 rounded-lg bg-muted/80 p-1 group-data-horizontal/tabs:h-auto sm:flex sm:flex-wrap sm:items-center sm:justify-start lg:hidden',
        className,
      )}
    >
      {tabsConfig.tabs.map((tab) => {
        const Icon = tab.icon
        const count = effectiveCounts[tab.value]

        return (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="h-8 justify-start gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium data-active:bg-background data-active:text-foreground data-active:shadow-xs dark:data-active:border-input dark:data-active:bg-input/40 sm:flex-none sm:justify-center"
          >
            <Icon className="size-3.5 shrink-0" />
            <span className="truncate">{tab.label}</span>
            {typeof count === 'number' && count > 0 ? (
              <span
                className={cn(
                  'shrink-0 text-[11px] tabular-nums',
                  effectiveTone === 'issue'
                    ? 'font-semibold text-destructive'
                    : 'font-medium text-muted-foreground',
                )}
              >
                ({count})
              </span>
            ) : null}
          </TabsTrigger>
        )
      })}
    </TabsList>
  )
}
