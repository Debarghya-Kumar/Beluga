import { useState, type ElementType } from 'react'
import { RiCheckLine } from '@remixicon/react'
import { cn } from 'cn'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ROUTES } from '@/routes/paths'

type IconComponent = ElementType<{ className?: string }>

export type Pricing4PlanFeature =
  | string
  | {
      text: string
      icon?: IconComponent
    }

export interface Pricing4Plan {
  name: string
  monthlyPrice: string
  yearlyPrice: string
  period: {
    monthly: string
    yearly: string
  }
  description: {
    monthly: string
    yearly: string
  }
  buttonText: string
  buttonUrl?: string
  highlighted?: boolean
  highlightedLabel?: string
  features: Pricing4PlanFeature[]
}

export interface Pricing4Props {
  heading: string
  description?: string
  plans: Pricing4Plan[]
  className?: string
}

type Props = Partial<Pricing4Props>

function pricing4PlanFeatureText(feature: Pricing4PlanFeature): string {
  return typeof feature === 'string' ? feature : feature.text
}

const defaultProps: Pricing4Props = {
  heading: 'Transparent plans for learners and providers',
  description:
    'Trainees explore verified courses and track skills for free. Training providers upgrade as cohorts and placement analytics grow.',
  plans: [
    {
      name: 'Trainee Free',
      monthlyPrice: '$0',
      yearlyPrice: '$0',
      period: {
        monthly: 'Per month',
        yearly: 'Per year',
      },
      description: {
        monthly: 'Everything learners need to pick verified IT training.',
        yearly: 'Everything learners need to pick verified IT training.',
      },
      buttonText: 'Start Free as Trainee',
      buttonUrl: ROUTES.public.register,
      highlighted: false,
      features: [
        'Full access to verified courses & roles',
        'AI resume & job-description skill-gap check',
        'Personal certificate & progress tracker',
        'Verified alumni review submission',
        'Zero sponsored or pay-to-rank listings',
      ],
    },
    {
      name: 'Provider Pro',
      monthlyPrice: '$79',
      yearlyPrice: '$790',
      period: {
        monthly: 'Per month',
        yearly: 'Per year',
      },
      description: {
        monthly: 'For private academies publishing verified outcomes.',
        yearly: 'For private academies publishing verified outcomes. Save 17%.',
      },
      buttonText: 'Apply as Provider',
      buttonUrl: `${ROUTES.public.register}?role=provider`,
      highlighted: true,
      highlightedLabel: 'Most popular',
      features: [
        'Verified institute badge & public profile',
        'Unlimited course & role-track publishing',
        'Trainer assignment & cohort management',
        'Verified graduate certificate issuance',
        'Learner feedback & completion analytics',
      ],
    },
    {
      name: 'Institution & Enterprise',
      monthlyPrice: '$240',
      yearlyPrice: '$2,400',
      period: {
        monthly: 'Per month',
        yearly: 'Per year',
      },
      description: {
        monthly: 'For multi-campus polytechnics and hiring partners.',
        yearly: 'For multi-campus polytechnics and hiring partners. Save 17%.',
      },
      buttonText: 'Contact Beluga Team',
      buttonUrl: ROUTES.public.about,
      highlighted: false,
      features: [
        'Multi-campus & department governance',
        'Dedicated accreditation & audit workflows',
        'Bulk cohort onboarding & CSV/API sync',
        'Custom skill-taxonomy & role mapping',
        'Priority support & SLA',
      ],
    },
  ],
}

function Pricing4({
  heading = defaultProps.heading,
  description = defaultProps.description,
  plans = defaultProps.plans,
  className,
}: Props) {
  const firstHighlightedIndex = plans.findIndex((p) => p.highlighted)
  const [isAnnually, setIsAnnually] = useState(false)

  return (
    <section className={cn('py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6">
          <h2 className="text-3xl font-medium tracking-tight text-pretty lg:text-5xl">
            {heading}
          </h2>
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            {description && (
              <p className="max-w-3xl text-muted-foreground lg:text-xl">
                {description}
              </p>
            )}
            <Tabs
              value={isAnnually ? 'annually' : 'monthly'}
              onValueChange={(value) => setIsAnnually(value === 'annually')}
              className="w-fit shrink-0"
              aria-label="Billing period"
            >
              <TabsList className="grid h-11 w-max grid-cols-2 gap-1 rounded-lg p-1 text-lg">
                <TabsTrigger
                  value="monthly"
                  className="h-full min-h-0 rounded-md px-7 py-0 font-semibold text-muted-foreground data-active:text-foreground"
                >
                  Monthly
                </TabsTrigger>
                <TabsTrigger
                  value="annually"
                  className="h-full min-h-0 rounded-md px-7 py-0 font-semibold text-muted-foreground data-active:text-foreground"
                >
                  Yearly
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="flex w-full flex-col items-stretch gap-6 md:flex-row">
            {plans.map((plan, index) => {
              const isHighlighted =
                firstHighlightedIndex !== -1 && index === firstHighlightedIndex
              const targetUrl = plan.buttonUrl ?? ROUTES.public.register

              return (
                <div
                  key={plan.name}
                  className={cn(
                    'flex w-full flex-col rounded-lg border p-6 text-left',
                    isHighlighted && 'bg-muted',
                  )}
                >
                  <Badge
                    variant={isHighlighted ? 'default' : 'outline'}
                    className="mb-8 block w-fit uppercase"
                  >
                    {plan.name}
                  </Badge>
                  <h3 className="font-sans text-4xl font-semibold tracking-tight lg:text-5xl">
                    {isAnnually ? plan.yearlyPrice : plan.monthlyPrice}
                  </h3>
                  <p
                    className={cn(
                      'text-muted-foreground',
                      plan.monthlyPrice === '$0' && 'invisible',
                    )}
                  >
                    {isAnnually ? plan.period.yearly : plan.period.monthly}
                  </p>
                  <Separator className="my-6" />
                  <div className="flex h-full flex-col justify-between gap-20">
                    <ul className="space-y-4 text-muted-foreground md:leading-snug">
                      {plan.features.map((feature, featureIndex) => (
                        <li
                          key={featureIndex}
                          className="flex items-center gap-2"
                        >
                          <RiCheckLine
                            className="size-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{pricing4PlanFeatureText(feature)}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="w-full"
                      variant={isHighlighted ? 'default' : 'outline'}
                      nativeButton={false}
                      render={
                        targetUrl.startsWith('/') ? (
                          <Link to={targetUrl} />
                        ) : (
                          <a href={targetUrl} />
                        )
                      }
                    >
                      {plan.buttonText}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export { Pricing4 }
