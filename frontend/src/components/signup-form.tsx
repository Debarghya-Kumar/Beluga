import { useState, type ComponentType } from 'react'
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiBuildingLine,
  RiCheckLine,
  RiGraduationCapLine,
} from '@remixicon/react'
import { motion } from 'framer-motion'
import { cn } from 'cn'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { InputOTPForm } from '@/components/input-otp-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { registerAccountAccess } from '@/features/auth/auth-access'
import { FAST_TRANSITION } from '@/lib/motion'
import { ROUTES } from '@/routes/paths'

type SignupRole = 'student' | 'provider'
type SignupStep = 'role' | 'details' | 'otp'

interface SignupRoleConfig {
  value: SignupRole
  shortLabel: string
  label: string
  summary: string
  route: string
  icon: ComponentType<{ className?: string }>
}

const SIGNUP_ROLE_CONFIGS: SignupRoleConfig[] = [
  {
    value: 'student',
    shortLabel: 'Student',
    label: 'Student Account',
    summary:
      'Enroll in courses, track career role skills, and access AI study guidance.',
    route: ROUTES.student.dashboard,
    icon: RiGraduationCapLine,
  },
  {
    value: 'provider',
    shortLabel: 'Course Provider',
    label: 'Course Provider Account',
    summary:
      'Publish courses, manage trainers, monitor enrolled students, and view reviews.',
    route: ROUTES.provider.dashboard,
    icon: RiBuildingLine,
  },
]

const SIGNUP_ROLE_BY_KEY: Record<SignupRole, SignupRoleConfig> = {
  student: SIGNUP_ROLE_CONFIGS[0],
  provider: SIGNUP_ROLE_CONFIGS[1],
}

function parseInitialSignupRole(raw: string | null): SignupRole | null {
  if (raw === 'student' || raw === 'provider') {
    return raw
  }
  return null
}

interface SignupFormProps extends React.ComponentProps<'form'> {
  onStepChange?: (step: SignupStep) => void
}

export function SignupForm({
  className,
  onStepChange,
  ...props
}: SignupFormProps) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialRoleFromUrl = parseInitialSignupRole(searchParams.get('role'))

  const [step, setStep] = useState<SignupStep>(
    initialRoleFromUrl ? 'details' : 'role',
  )
  const [role, setRole] = useState<SignupRole>(initialRoleFromUrl ?? 'student')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const roleConfig = SIGNUP_ROLE_BY_KEY[role]
  const RoleIcon = roleConfig.icon

  const goToStep = (nextStep: SignupStep) => {
    setStep(nextStep)
    onStepChange?.(nextStep)
  }

  const handleConfirmRole = (nextRole: SignupRole = role) => {
    setRole(nextRole)
    setError(null)
    setSearchParams({ role: nextRole }, { replace: true })
    goToStep('details')
  }

  const handleBackToRoleSelection = () => {
    setError(null)
    setSearchParams({}, { replace: true })
    goToStep('role')
  }

  const handleSignupSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!fullName.trim()) {
      setError('Enter your full name.')
      return
    }
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setError(null)
    goToStep('otp')
    toast.success(`Verification code sent to ${trimmedEmail}.`)
  }

  if (step === 'otp') {
    return (
      <motion.div
        key="signup-otp-step"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={FAST_TRANSITION}
      >
        <InputOTPForm
          email={email.trim() || 'student@skilltrack.local'}
          title="Verify your email"
          description="Enter the verification code we sent to confirm your email:"
          submitLabel="Verify & Create Account"
          onBack={() => goToStep('details')}
          onVerified={() => {
            registerAccountAccess(email, role)
            toast.success(`${roleConfig.label} verified and created.`)
            navigate(roleConfig.route)
          }}
        />
      </motion.div>
    )
  }

  if (step === 'role') {
    return (
      <motion.div
        key="signup-role-step"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={FAST_TRANSITION}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            handleConfirmRole(role)
          }}
          className={cn(
            'mx-auto flex w-full max-w-sm flex-col gap-6',
            className,
          )}
          noValidate
          {...props}
        >
          <FieldGroup>
            <div className="flex flex-col items-center gap-1 text-center">
              <h1 className="text-2xl font-bold">Choose your account type</h1>
              <p className="text-sm text-balance text-muted-foreground">
                Select how you want to use Skill-Track before filling out the
                form
              </p>
            </div>

            <Field>
              <FieldLabel>Register As</FieldLabel>
              <div className="flex flex-col gap-2.5">
                {SIGNUP_ROLE_CONFIGS.map((option) => {
                  const OptionIcon = option.icon
                  const isSelected = option.value === role

                  return (
                    <Button
                      key={option.value}
                      type="button"
                      variant="outline"
                      aria-pressed={isSelected}
                      onClick={() => setRole(option.value)}
                      className={cn(
                        'h-auto w-full items-start justify-start gap-3 p-3.5 text-left font-normal whitespace-normal transition-colors',
                        isSelected &&
                          'border-primary bg-primary/5 ring-2 ring-primary/20 hover:bg-primary/10',
                      )}
                    >
                      <div
                        className={cn(
                          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border',
                          isSelected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        <OptionIcon className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {option.label}
                          </span>
                          {isSelected ? (
                            <RiCheckLine className="size-4 shrink-0 text-primary" />
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                          {option.summary}
                        </p>
                      </div>
                    </Button>
                  )
                })}
              </div>
            </Field>

            <Field>
              <Button type="submit" className="w-full">
                Continue as {roleConfig.shortLabel}
                <RiArrowRightLine />
              </Button>
              <FieldDescription className="text-center">
                Already have an account?{' '}
                <Link
                  to={ROUTES.public.login}
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                >
                  Login
                </Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </motion.div>
    )
  }

  return (
    <motion.div
      key={`signup-details-${role}`}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={FAST_TRANSITION}
    >
      <form
        onSubmit={handleSignupSubmit}
        className={cn('mx-auto flex w-full max-w-sm flex-col gap-6', className)}
        noValidate
        {...props}
      >
        <FieldGroup>
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleBackToRoleSelection}
              className="-ml-2 text-muted-foreground hover:text-foreground"
            >
              <RiArrowLeftLine />
              Change role
            </Button>
            <Badge variant="secondary" className="gap-1.5">
              <RoleIcon className="size-3.5" />
              {roleConfig.label}
            </Badge>
          </div>

          <div className="flex flex-col items-center gap-1 text-center">
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="text-sm text-balance text-muted-foreground">
              Fill in the form below to create your account
            </p>
          </div>
          <Field>
            <FieldLabel htmlFor="name">Full Name</FieldLabel>
            <Input
              id="name"
              type="text"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value)
                if (error) setError(null)
              }}
              placeholder="John Doe"
              required
            />
          </Field>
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
              placeholder="m@example.com"
              required
            />
            <FieldDescription>
              We&apos;ll use this to contact you. We will not share your email
              with anyone else.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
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
            <FieldDescription>
              Must be at least 8 characters long.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                if (error) setError(null)
              }}
              required
            />
            <FieldDescription>Please confirm your password.</FieldDescription>
          </Field>
          {error ? <FieldError>{error}</FieldError> : null}
          <Field>
            <Button type="submit">Create Account</Button>
            <FieldDescription className="text-center">
              Already have an account?{' '}
              <Link
                to={ROUTES.public.login}
                className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >
                Login
              </Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </motion.div>
  )
}
