import { useId, useState } from 'react'
import { RiLoader4Line } from '@remixicon/react'
import { cn } from 'cn'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

export interface NewsletterButton {
  text: string
  url: string
  icon?: React.ReactNode
}

export interface NewsletterFormProps {
  heading: string
  description: string
  emailPlaceholder?: string
  button: NewsletterButton
  disclaimer?: string
  successMessage: string
  submittingLabel: string
  className?: string
}

const newsletterFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Please enter a valid email'),
})

export type NewsletterFormData = z.infer<typeof newsletterFormSchema>

export interface Newsletter1Props extends NewsletterFormProps {
  onSubmit?: (data: NewsletterFormData) => Promise<void>
}

type Props = Partial<Newsletter1Props>

const defaultProps: Newsletter1Props = {
  heading: 'Get Beluga Career & Syllabus Briefs',
  description:
    'Monthly market skill demand notes, new verified IT courses, and outcome benchmark highlights. No ads or spam.',
  emailPlaceholder: 'you@example.com',
  button: {
    text: 'Subscribe',
    url: '#',
  },
  disclaimer: 'Unsubscribe any time. Consent-first updates only.',
  successMessage:
    "You're subscribed. Watch your inbox for our next Beluga digest.",
  submittingLabel: 'Subscribing…',
}

function Newsletter1({
  heading = defaultProps.heading,
  description = defaultProps.description,
  emailPlaceholder = defaultProps.emailPlaceholder,
  button = defaultProps.button,
  disclaimer = defaultProps.disclaimer,
  successMessage = defaultProps.successMessage,
  submittingLabel = defaultProps.submittingLabel,
  className,
  onSubmit,
}: Props) {
  const emailId = useId()
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)
  const [rootError, setRootError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRootError(null)

    const parsed = newsletterFormSchema.safeParse({ email })
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? 'Please enter a valid email')
      return
    }

    setEmailError(null)
    setIsSubmitting(true)
    try {
      if (onSubmit) {
        await onSubmit(parsed.data)
      } else {
        await new Promise((resolve) => setTimeout(resolve, 600))
      }
      setIsSubmitted(true)
      setEmail('')
    } catch {
      setRootError('Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className={cn('py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center">
          <h2 className="max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">
            {heading}
          </h2>
          <p className="max-w-2xl text-muted-foreground">{description}</p>
          {isSubmitted ? (
            <div
              role="status"
              aria-live="polite"
              className="w-full max-w-md rounded-lg bg-muted px-4 py-3 text-sm font-medium"
            >
              {successMessage}
            </div>
          ) : (
            <form
              onSubmit={handleFormSubmit}
              noValidate
              className="flex w-full max-w-md flex-col gap-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <Field data-invalid={Boolean(emailError)} className="flex-1">
                  <FieldLabel htmlFor={emailId} className="sr-only">
                    Email
                  </FieldLabel>
                  <Input
                    id={emailId}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (emailError) setEmailError(null)
                    }}
                    placeholder={emailPlaceholder}
                    aria-invalid={Boolean(emailError)}
                    className="h-11"
                  />
                  {emailError ? (
                    <FieldError>{emailError}</FieldError>
                  ) : null}
                </Field>
                <Button
                  type="submit"
                  className="h-11 sm:w-auto"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <RiLoader4Line
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : null}
                  {isSubmitting ? submittingLabel : button.text}
                </Button>
              </div>
              {rootError ? (
                <p className="text-sm text-destructive">{rootError}</p>
              ) : null}
            </form>
          )}
          {disclaimer ? (
            <p className="text-sm text-muted-foreground">{disclaimer}</p>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export { Newsletter1 }
