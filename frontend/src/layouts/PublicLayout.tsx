import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'

interface LayoutProps {
  children?: ReactNode
}

export function PublicLayout({ children }: LayoutProps) {
  return (
    <div className="min-h-svh bg-background text-foreground">
      {children ?? <Outlet />}
    </div>
  )
}
