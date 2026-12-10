import { useState, type ReactNode } from 'react'
import { cn } from 'cn'
import { Link } from 'react-router-dom'

import { ROUTES } from '@/routes/paths'
import { FALLBACK_AUTH_COVER, getRandomAuthCover } from './auth-covers'

interface AuthSplitLayoutProps {
  children: ReactNode
  coverAlt?: string
  coverSrc?: string
  centered?: boolean
}

export function AuthSplitLayout({
  children,
  coverAlt = 'Beluga workspace cover',
  coverSrc,
  centered = false,
}: AuthSplitLayoutProps) {
  const [imgSrc, setImgSrc] = useState<string>(
    () => coverSrc ?? getRandomAuthCover(),
  )

  return (
    <div
      className={cn(
        'min-h-svh',
        centered ? 'flex flex-col' : 'grid lg:grid-cols-2',
      )}
    >
      <div className="flex flex-1 flex-col gap-4 p-6 md:p-10">
        <div
          className={cn(
            'flex gap-2',
            centered ? 'justify-center' : 'justify-center md:justify-start',
          )}
        >
          <Link
            to={ROUTES.public.home}
            className="flex items-center font-semibold tracking-tight"
          >
            Beluga
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
      {!centered ? (
        <div className="relative hidden bg-muted lg:block">
          <img
            src={imgSrc}
            alt={coverAlt}
            onError={() => setImgSrc(FALLBACK_AUTH_COVER)}
            className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.55]"
          />
        </div>
      ) : null}
    </div>
  )
}
