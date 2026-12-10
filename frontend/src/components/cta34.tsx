import { cn } from 'cn'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/routes/paths'

export interface CtaButton {
  text: string
  url: string
  icon?: React.ReactNode
}

export interface CtaButtons {
  primary?: CtaButton
  secondary?: CtaButton
}

export interface CtaSimpleProps {
  heading: string
  description: string
  buttons?: CtaButtons
  className?: string
}

export interface Cta34Props extends CtaSimpleProps {}
type Props = Partial<Cta34Props>

const defaultProps: Cta34Props = {
  heading: 'Ready to track measurable IT career outcomes?',
  description:
    'Create a free Trainee account to run AI resume skill-gap checks, or apply to publish verified courses as a Course Provider.',
  buttons: {
    primary: {
      text: 'Get Started Free',
      url: ROUTES.public.register,
    },
    secondary: {
      text: 'Browse Public Catalog',
      url: ROUTES.public.courses,
    },
  },
}

function renderActionTarget(url: string) {
  return url.startsWith('/') ? <Link to={url} /> : <a href={url} />
}

function Cta34({
  heading = defaultProps.heading,
  description = defaultProps.description,
  buttons = defaultProps.buttons,
  className,
}: Props) {
  return (
    <section className={cn('py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="border-t pt-12">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 text-center">
            <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">
              {heading}
            </h2>
            <p className="max-w-2xl text-muted-foreground lg:text-lg">
              {description}
            </p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              {buttons?.primary ? (
                <Button
                  nativeButton={false}
                  render={renderActionTarget(buttons.primary.url)}
                  size="lg"
                >
                  {buttons.primary.icon}
                  {buttons.primary.text}
                </Button>
              ) : null}
              {buttons?.secondary ? (
                <Button
                  nativeButton={false}
                  render={renderActionTarget(buttons.secondary.url)}
                  variant="outline"
                  size="lg"
                >
                  {buttons.secondary.icon}
                  {buttons.secondary.text}
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export { Cta34 }
