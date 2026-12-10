import { useState } from 'react'
import { cn } from 'cn'

import { Button } from '@/components/ui/button'

const COOKIE_CONSENT_STORAGE_KEY = 'beluga-cookie-consent-v1'

export interface CookieBanner1Props {
  message: string
  rejectText: string
  acceptText: string
  defaultVisible?: boolean
  className?: string
}

type Props = Partial<CookieBanner1Props>

const defaultProps: CookieBanner1Props = {
  message:
    'Beluga uses essential cookies to keep public pages fast, secure, and remember your theme preferences.',
  rejectText: 'Reject',
  acceptText: 'Accept',
  defaultVisible: true,
}

function readInitialConsentVisibility(defaultVisible: boolean): boolean {
  if (!defaultVisible) return false
  try {
    return localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) === null
  } catch {
    return defaultVisible
  }
}

function CookieBanner1({
  message = defaultProps.message,
  rejectText = defaultProps.rejectText,
  acceptText = defaultProps.acceptText,
  defaultVisible = defaultProps.defaultVisible ?? true,
  className,
}: Props) {
  const [visible, setVisible] = useState(() =>
    readInitialConsentVisibility(defaultVisible),
  )

  const handleDismiss = (choice: 'accepted' | 'rejected') => {
    try {
      localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, choice)
    } catch {
      // Ignore storage access errors
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card px-4 py-3',
        className,
      )}
    >
      <div className="mx-auto flex max-w-5xl flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{message}</p>
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleDismiss('rejected')}
          >
            {rejectText}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => handleDismiss('accepted')}
          >
            {acceptText}
          </Button>
        </div>
      </div>
    </div>
  )
}

export { CookieBanner1 }
