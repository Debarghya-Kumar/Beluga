import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from 'cn'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { InputOTPForm } from '@/components/input-otp-form'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { resolveAccountAccess } from '@/features/auth/auth-access'
import { FAST_TRANSITION } from '@/lib/motion'
import { ROUTES } from '@/routes/route-registry'

type LoginStep = 'credentials' | 'otp'

interface LoginFormProps extends React.ComponentProps<'form'> {
  onStepChange?: (step: LoginStep) => void
}

export function LoginForm({
  className,
  onStepChange,
  ...props
}: LoginFormProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState<LoginStep>('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const goToStep = (nextStep: LoginStep) => {
    setStep(nextStep)
    onStepChange?.(nextStep)
  }

  const handleCredentialsSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length === 0) {
      setError('Enter your password.')
      return
    }

    setError(null)
    goToStep('otp')
    toast.success(`Verification code sent to ${trimmedEmail}.`)
  }

  if (step === 'otp') {
    const activeEmail = email.trim() || 'student@beluga.local'
    return (
      <motion.div
        key="login-otp-step"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={FAST_TRANSITION}
      >
        <InputOTPForm
          email={activeEmail}
          onBack={() => goToStep('credentials')}
          onVerified={() => {
            const access = resolveAccountAccess(activeEmail)
            toast.success(`Signed in. Redirecting to ${access.portalName}.`)
            navigate(access.route)
          }}
        />
      </motion.div>
    )
  }

  return (
    <motion.div
      key="login-credentials-step"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={FAST_TRANSITION}
    >
      <form
        onSubmit={handleCredentialsSubmit}
        className={cn('mx-auto flex w-full max-w-sm flex-col gap-6', className)}
        noValidate
        {...props}
      >
        <FieldGroup>
          <div className="flex flex-col items-center gap-1 text-center">
            <h1 className="text-2xl font-bold">Login to your account</h1>
            <p className="text-sm text-balance text-muted-foreground">
              Enter your email below to login to your account
            </p>
          </div>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (error) setError(null)
              }}
              placeholder="student@beluga.local"
              required
            />
          </Field>
          <Field>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Button
                type="button"
                variant="link"
                onClick={() => {
                  const trimmedEmail = email.trim()
                  if (trimmedEmail && trimmedEmail.includes('@')) {
                    setError(null)
                    goToStep('otp')
                    toast.info(`Sent a recovery code to ${trimmedEmail}.`)
                    return
                  }
                  toast.info(
                    'Enter your email address above, then select Forgot your password to receive a login code.',
                  )
                }}
                className="ml-auto h-auto p-0 text-sm font-normal text-muted-foreground hover:text-foreground"
              >
                Forgot your password?
              </Button>
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (error) setError(null)
              }}
              required
            />
          </Field>
          {error ? <FieldError>{error}</FieldError> : null}
          <Field>
            <Button type="submit">Login</Button>
            <FieldDescription className="text-center">
              Don&apos;t have an account?{' '}
              <Link
                to={ROUTES.public.register}
                className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >
                Sign up
              </Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </motion.div>
  )
}
