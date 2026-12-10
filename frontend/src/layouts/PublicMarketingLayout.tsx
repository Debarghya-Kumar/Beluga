import { useEffect, type ReactNode } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import { BelugaFooter } from '@/components/beluga-footer'
import { CookieBanner1 } from '@/components/cookie-banner1'
import { Navbar35 } from '@/components/navbar35'
import { PromoBanner1 } from '@/components/promo-banner1'
import { PUBLIC_PAGE_TITLES } from '@/public/public-marketing-data'

interface PublicMarketingLayoutProps {
  children?: ReactNode
}

export function PublicMarketingLayout({
  children,
}: PublicMarketingLayoutProps) {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    document.title = PUBLIC_PAGE_TITLES[pathname] ?? 'Beluga'
    return () => {
      document.title = 'Beluga'
    }
  }, [pathname])

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
        <PromoBanner1 />
        <Navbar35 />
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children ?? <Outlet />}
      </main>

      <BelugaFooter />

      <CookieBanner1 />
    </div>
  )
}
