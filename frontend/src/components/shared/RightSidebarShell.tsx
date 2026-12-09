import type { ReactNode } from 'react'
import { cn } from 'cn'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

interface RightSidebarShellProps {
  open: boolean
  isDesktop: boolean
  onOpenChange: (open: boolean) => void
  ariaLabel: string
  sheetTitle: string
  sheetDescription: string
  children: ReactNode
}

/**
 * Shared desktop right rail and mobile sheet container for secondary sidebars.
 */
export function RightSidebarShell({
  open,
  isDesktop,
  onOpenChange,
  ariaLabel,
  sheetTitle,
  sheetDescription,
  children,
}: RightSidebarShellProps) {
  if (isDesktop) {
    return (
      <aside
        aria-label={ariaLabel}
        aria-hidden={!open}
        data-state={open ? 'expanded' : 'collapsed'}
        className="hidden shrink-0 text-sidebar-foreground lg:block"
      >
        <div
          className={cn(
            'relative h-svh bg-transparent transition-[width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]',
            open ? 'w-(--right-sidebar-width,var(--sidebar-width))' : 'w-0',
          )}
        />
        <div
          inert={!open}
          className={cn(
            'fixed inset-y-0 z-10 hidden h-svh w-(--right-sidebar-width,var(--sidebar-width)) px-2 pb-2 pt-4 transition-[right] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] lg:flex',
            open
              ? 'right-0'
              : 'pointer-events-none right-[calc(var(--right-sidebar-width,var(--sidebar-width))*-1)]',
          )}
        >
          {children}
        </div>
      </aside>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-(--right-sidebar-width,var(--sidebar-width))! max-w-[92vw] bg-sidebar px-2 pb-2 pt-4 text-sidebar-foreground sm:max-w-none"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>{sheetTitle}</SheetTitle>
          <SheetDescription>{sheetDescription}</SheetDescription>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  )
}
