import { useCallback, useEffect, useRef, useState } from 'react'
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiEyeOffLine,
  RiLayoutRightLine,
  RiSparkling2Line,
} from '@remixicon/react'
import { cn } from 'cn'
import { motion } from 'framer-motion'
import { useLocation, useSearchParams } from 'react-router-dom'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  SidebarTrigger,
  useSidebar,
  type SidebarMode,
} from '@/components/ui/sidebar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useResolvedHeaderTabMeta } from '@/components/header-tabs'
import { FAST_TRANSITION } from '@/lib/motion'
import {
  getPageTitleFromPathname,
  getRoleFromPathname,
} from '@/routes/route-registry'
import {
  getPageTabsForPathname,
  resolveActivePageTab,
  type PageTabsConfig,
} from '@/routes/route-registry'
import type {
  HeaderTabCountTone,
  HeaderTabCounts,
} from '@/components/header-tabs'

interface SiteHeaderProps {
  aiOpen?: boolean
  onToggleAi?: () => void
  showAiViewBadge?: boolean
  aiCanSeePage?: boolean
  aiThinking?: boolean
  onToggleAiCanSeePage?: () => void
}

interface ScrollState {
  isScrollable: boolean
  canScrollLeft: boolean
  canScrollRight: boolean
}

const INITIAL_SCROLL_STATE: ScrollState = {
  isScrollable: false,
  canScrollLeft: false,
  canScrollRight: false,
}

const SIDEBAR_TRIGGER_TOOLTIPS: Record<SidebarMode, string> = {
  expanded: 'Sidebar: Opened (click for icons only, Ctrl+B)',
  icon: 'Sidebar: Icons only (click to hide, Ctrl+B)',
  hidden: 'Sidebar: Hidden (click to open, Ctrl+B)',
}

interface HeaderScrollableTabsProps {
  tabsConfig: PageTabsConfig
  pageTitle: string
  activeTab: string
  tabCounts: HeaderTabCounts
  countTone: HeaderTabCountTone
  onTabChange: (value: string) => void
}

function HeaderScrollableTabs({
  tabsConfig,
  pageTitle,
  activeTab,
  tabCounts,
  countTone,
  onTabChange,
}: HeaderScrollableTabsProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [scrollState, setScrollState] =
    useState<ScrollState>(INITIAL_SCROLL_STATE)

  const measureScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return

    const maxScroll = el.scrollWidth - el.clientWidth
    const nextIsScrollable = maxScroll > 2
    const nextCanLeft = nextIsScrollable && el.scrollLeft > 2
    const nextCanRight = nextIsScrollable && el.scrollLeft < maxScroll - 2

    setScrollState((prev) => {
      if (
        prev.isScrollable === nextIsScrollable &&
        prev.canScrollLeft === nextCanLeft &&
        prev.canScrollRight === nextCanRight
      ) {
        return prev
      }
      return {
        isScrollable: nextIsScrollable,
        canScrollLeft: nextCanLeft,
        canScrollRight: nextCanRight,
      }
    })
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const frame = window.requestAnimationFrame(measureScroll)
    const observer = new ResizeObserver(measureScroll)
    observer.observe(el)
    if (el.parentElement) {
      observer.observe(el.parentElement)
    }

    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [measureScroll, tabsConfig.id, tabsConfig.tabs.length])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const frame = window.requestAnimationFrame(() => {
      const selected = el.querySelector<HTMLElement>('[aria-selected="true"]')
      if (selected) {
        selected.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'nearest',
        })
      }
      measureScroll()
    })

    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [activeTab, measureScroll, tabsConfig.id])

  const handleScrollStep = (direction: 'left' | 'right') => {
    const el = scrollRef.current
    if (!el) return

    const delta = Math.max(140, Math.round(el.clientWidth * 0.65))
    el.scrollBy({
      left: direction === 'left' ? -delta : delta,
      behavior: 'smooth',
    })
  }

  return (
    <div className="hidden min-w-0 flex-1 items-center justify-center lg:flex">
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            onTabChange(value)
          }
        }}
        className="w-full min-w-0 items-center"
      >
        <div className="flex h-8 w-fit max-w-full min-w-0 items-center gap-0.5 rounded-lg bg-muted/80 p-[3px]">
          {scrollState.isScrollable ? (
            <ActionTooltip label="Scroll tabs left" side="bottom">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => handleScrollStep('left')}
                disabled={!scrollState.canScrollLeft}
                aria-label="Scroll tabs left"
                className="size-6.5 shrink-0 text-muted-foreground hover:bg-background/70 hover:text-foreground disabled:opacity-35"
              >
                <RiArrowLeftSLine className="size-4" />
              </Button>
            </ActionTooltip>
          ) : null}

          <TabsList
            ref={scrollRef}
            onScroll={measureScroll}
            aria-label={`${pageTitle} sections`}
            className="flex h-7 w-auto min-w-0 shrink items-center justify-start gap-0.5 overflow-x-auto rounded-md bg-transparent p-0 group-data-horizontal/tabs:h-7 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tabsConfig.tabs.map((tab) => {
              const Icon = tab.icon
              const count = tabCounts[tab.value]
              const isActive = activeTab === tab.value
              const tooltipText =
                typeof count === 'number' && count > 0
                  ? countTone === 'issue'
                    ? `${tab.tooltip} (${count} ${count === 1 ? 'issue' : 'issues'})`
                    : `${tab.tooltip} (${count})`
                  : tab.tooltip

              return (
                <ActionTooltip
                  key={tab.value}
                  label={tooltipText}
                  side="bottom"
                >
                  <TabsTrigger
                    value={tab.value}
                    className="relative h-7 flex-none shrink-0 gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium data-active:border-transparent! data-active:bg-transparent! data-active:shadow-none!"
                  >
                    {isActive ? (
                      <motion.span
                        layoutId={`header-active-tab-${tabsConfig.id}`}
                        transition={FAST_TRANSITION}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-md bg-background shadow-xs dark:border dark:border-input dark:bg-input/40"
                      />
                    ) : null}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <Icon className="size-3.5 shrink-0" />
                      <span>{tab.label}</span>
                      {typeof count === 'number' && count > 0 ? (
                        <span
                          className={cn(
                            'text-[11px] tabular-nums',
                            countTone === 'issue'
                              ? 'font-semibold text-destructive'
                              : 'font-medium text-muted-foreground',
                          )}
                        >
                          ({count})
                        </span>
                      ) : null}
                    </span>
                  </TabsTrigger>
                </ActionTooltip>
              )
            })}
          </TabsList>

          {scrollState.isScrollable ? (
            <ActionTooltip label="Scroll tabs right" side="bottom">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => handleScrollStep('right')}
                disabled={!scrollState.canScrollRight}
                aria-label="Scroll tabs right"
                className="size-6.5 shrink-0 text-muted-foreground hover:bg-background/70 hover:text-foreground disabled:opacity-35"
              >
                <RiArrowRightSLine className="size-4" />
              </Button>
            </ActionTooltip>
          ) : null}
        </div>
      </Tabs>
    </div>
  )
}

export function SiteHeader({
  aiOpen = false,
  onToggleAi,
  showAiViewBadge = false,
  aiCanSeePage = true,
  aiThinking = false,
  onToggleAiCanSeePage,
}: SiteHeaderProps) {
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { isMobile, mode } = useSidebar()
  const activeRole = getRoleFromPathname(pathname)
  const pageTitle = getPageTitleFromPathname(pathname)
  const tabsConfig = getPageTabsForPathname(pathname)
  const { counts: tabCounts, tone: countTone } =
    useResolvedHeaderTabMeta(pathname)

  const activeTab = tabsConfig
    ? resolveActivePageTab(tabsConfig, searchParams.get('tab'))
    : ''

  const handleTabChange = (value: string) => {
    if (!tabsConfig || typeof value !== 'string') return
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', value)
        return next
      },
      { replace: true },
    )
  }

  const rightToggleTooltip =
    activeRole === 'provider'
      ? aiOpen
        ? 'Hide schedule & alerts (Ctrl+I)'
        : 'Open schedule & alerts (Ctrl+I)'
      : activeRole === 'admin'
        ? aiOpen
          ? 'Hide calendar & tasks (Ctrl+I)'
          : 'Open calendar & tasks (Ctrl+I)'
        : aiOpen
          ? 'Hide AI sidebar (Ctrl+I)'
          : 'Open AI sidebar (Ctrl+I)'

  const rightToggleLabel =
    activeRole === 'provider'
      ? 'Toggle Schedule and Alerts'
      : activeRole === 'admin'
        ? 'Toggle Calendar and Tasks'
        : 'Toggle AI Sidebar'

  return (
    <header className="@container/header sticky top-0 z-20 flex h-(--header-height) w-full min-w-0 shrink-0 items-center border-b bg-background/95 backdrop-blur-xs transition-[width,height] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] md:rounded-t-xl">
      <div className="flex h-full w-full min-w-0 items-center justify-between gap-x-2 px-4 lg:gap-x-3 lg:px-6">
        <div
          className={cn(
            'flex h-(--header-height) min-w-0 shrink-0 items-center gap-1 lg:gap-2',
            tabsConfig ? 'max-w-44 sm:max-w-56 lg:max-w-48 xl:max-w-none' : '',
          )}
        >
          <ActionTooltip
            label={
              isMobile
                ? 'Toggle menu sidebar (Ctrl+B)'
                : SIDEBAR_TRIGGER_TOOLTIPS[mode]
            }
            side="bottom"
          >
            <SidebarTrigger className="-ml-1 shrink-0" />
          </ActionTooltip>
          <Separator
            orientation="vertical"
            className="mx-1.5 h-4 shrink-0 data-vertical:self-auto sm:mx-2"
          />
          <h1 className="truncate text-base font-medium">{pageTitle}</h1>
        </div>

        {tabsConfig ? (
          <HeaderScrollableTabs
            tabsConfig={tabsConfig}
            pageTitle={pageTitle}
            activeTab={activeTab}
            tabCounts={tabCounts}
            countTone={countTone}
            onTabChange={handleTabChange}
          />
        ) : null}

        {showAiViewBadge || onToggleAi ? (
          <div className="ml-auto flex h-(--header-height) shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-0">
            {showAiViewBadge && onToggleAiCanSeePage ? (
              <ActionTooltip
                label={
                  aiCanSeePage
                    ? 'AI sees this page while you remain in control. Click to pause.'
                    : 'AI page view is paused. Click to let AI see this page.'
                }
                side="bottom"
              >
                <Button
                  type="button"
                  variant={aiCanSeePage ? 'outline' : 'secondary'}
                  size="xs"
                  aria-pressed={aiCanSeePage}
                  onClick={onToggleAiCanSeePage}
                  className={cn(
                    'h-6.5 gap-1.5 rounded-full px-2 text-[11px] font-medium',
                    aiCanSeePage
                      ? 'border-sky-500/35 bg-sky-500/10 text-foreground hover:bg-sky-500/15'
                      : 'border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {aiCanSeePage ? (
                    <RiSparkling2Line
                      className={cn(
                        'size-3 shrink-0 text-sky-500',
                        aiThinking && 'animate-pulse',
                      )}
                    />
                  ) : (
                    <RiEyeOffLine className="size-3 shrink-0" />
                  )}
                  <span className="hidden sm:inline">
                    {aiCanSeePage
                      ? aiThinking
                        ? 'AI updating...'
                        : 'AI sees page'
                      : 'AI view off'}
                  </span>
                </Button>
              </ActionTooltip>
            ) : null}

            {onToggleAi ? (
              <ActionTooltip label={rightToggleTooltip} side="bottom">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="-mr-1"
                  onClick={onToggleAi}
                  aria-expanded={aiOpen}
                  aria-label={rightToggleLabel}
                >
                  <RiLayoutRightLine />
                  <span className="sr-only">{rightToggleLabel}</span>
                </Button>
              </ActionTooltip>
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  )
}
