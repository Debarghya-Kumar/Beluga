import { useEffect, useState } from 'react'
import { RiArrowLeftLine, RiRefreshLine } from '@remixicon/react'
import { cn } from 'cn'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp'

const OTP_LENGTH = 6
const RESEND_COOLDOWN_SECONDS = 30
const DIGITS_ONLY_PATTERN = '^\\d+$'

export interface InputOTPFormProps {
  email?: string
  title?: string
  description?: string
  submitLabel?: string
  onBack?: () => void
  onVerified?: (code: string) => void
  className?: string
}

export function InputOTPForm({
  email = 'student@skilltrack.local',
  title = 'Verify your login',
  description = 'Enter the verification code we sent to your email address:',
  submitLabel = 'Verify',
  onBack,
  onVerified,
  className,
}: InputOTPFormProps) {
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = window.setTimeout(() => {
      setCooldown((current) => Math.max(0, current - 1))
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  const handleResend = () => {
    if (cooldown > 0) return
    setCooldown(RESEND_COOLDOWN_SECONDS)
    setError(null)
    toast.success(`Sent a fresh 6-digit code to ${email}.`)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (otp.length !== OTP_LENGTH) {
      setError(`Enter all ${OTP_LENGTH} digits sent to ${email}.`)
      return
    }
    setError(null)
    if (onVerified) {
      onVerified(otp)
    } else {
      toast.success('Verification code confirmed.')
    }
  }

  const handleMissingEmailAccess = () => {
    if (onBack) {
      onBack()
      toast.info(
        'Choose another email address or contact support to recover access.',
      )
      return
    }
    toast.info('Contact support@skilltrack.local to update your login email.')
  }

  const handleSupportClick = () => {
    toast.info(
      'Support can help verify your account at support@skilltrack.local.',
    )
  }

  return (
    <Card className={cn('mx-auto w-full max-w-md', className)}>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-(--card-spacing)"
        noValidate
      >
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            {description}{' '}
            <span className="font-medium text-foreground">{email}</span>.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Field data-invalid={Boolean(error)}>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="otp-verification">
                Verification code
              </FieldLabel>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={cooldown > 0}
                onClick={handleResend}
              >
                <RiRefreshLine />
                {cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend Code'}
              </Button>
            </div>

            <InputOTP
              id="otp-verification"
              maxLength={OTP_LENGTH}
              pattern={DIGITS_ONLY_PATTERN}
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={(nextValue) => {
                setOtp(nextValue)
                if (error) setError(null)
              }}
              aria-invalid={Boolean(error)}
              containerClassName="justify-center py-1"
              required
            >
              <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-11 *:data-[slot=input-otp-slot]:w-9.5 *:data-[slot=input-otp-slot]:text-lg sm:*:data-[slot=input-otp-slot]:h-12 sm:*:data-[slot=input-otp-slot]:w-11 sm:*:data-[slot=input-otp-slot]:text-xl">
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>
              <InputOTPSeparator className="mx-1 sm:mx-2" />
              <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-11 *:data-[slot=input-otp-slot]:w-9.5 *:data-[slot=input-otp-slot]:text-lg sm:*:data-[slot=input-otp-slot]:h-12 sm:*:data-[slot=input-otp-slot]:w-11 sm:*:data-[slot=input-otp-slot]:text-xl">
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>

            <FieldError>{error}</FieldError>

            <FieldDescription>
              <Button
                type="button"
                variant="link"
                onClick={handleMissingEmailAccess}
                className="h-auto p-0 text-left text-sm font-normal whitespace-normal text-muted-foreground underline underline-offset-4 hover:text-primary"
              >
                I no longer have access to this email address.
              </Button>
            </FieldDescription>
          </Field>
        </CardContent>

        <CardFooter>
          <Field>
            <Button type="submit" className="w-full">
              {submitLabel}
            </Button>
            {onBack ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={onBack}
              >
                <RiArrowLeftLine />
                Use a different email
              </Button>
            ) : null}
            <div className="text-sm text-muted-foreground">
              Having trouble signing in?{' '}
              <Button
                type="button"
                variant="link"
                onClick={handleSupportClick}
                className="h-auto p-0 text-sm font-normal text-muted-foreground underline underline-offset-4 hover:text-primary"
              >
                Contact support
              </Button>
            </div>
          </Field>
        </CardFooter>
      </form>
    </Card>
  )
}
