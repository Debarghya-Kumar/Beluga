import React from 'react'
import { RiAsterisk, RiCornerDownRightLine } from '@remixicon/react'
import { cn } from 'cn'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/routes/paths'

export interface ProcessStep {
  step: string
  title: string
  description: string
}

export interface Process1Props {
  heading?: string
  description?: string
  ctaLabel?: string
  ctaUrl?: string
  steps?: ProcessStep[]
  className?: string
}

const DEFAULT_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Skill & Resume Intake',
    description:
      'Trainees upload a resume or select target IT career roles while Helper AI extracts verified skill tokens and baseline readiness.',
  },
  {
    step: '02',
    title: 'Gap & Course Matching',
    description:
      'Beluga highlights missing technical skills against live role benchmarks and matches learners to vetted courses from accredited providers.',
  },
  {
    step: '03',
    title: 'Structured Training & Portfolios',
    description:
      'Learners complete ordered video modules, study guides, and hands-on projects while providers refine syllabi with market demand signals.',
  },
  {
    step: '04',
    title: 'Quarterly Outcome Follow-Ups',
    description:
      'Automated 90-day check-ins capture post-course employment status, role transitions, and salary growth with full learner consent controls.',
  },
]

function Process1({
  heading = 'How It Works',
  description = 'Every trainee and course cohort moves through four clear stages, connecting classroom learning directly to career outcomes.',
  ctaLabel = 'Get started',
  ctaUrl = ROUTES.public.register,
  steps = DEFAULT_STEPS,
  className,
}: Process1Props) {
  return (
    <section className={cn('py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-6 lg:gap-20">
          <div className="top-28 col-span-2 h-fit w-fit gap-3 space-y-7 py-8 lg:sticky">
            <div className="relative w-fit text-5xl font-semibold tracking-tight lg:text-7xl">
              <h2 className="w-fit">{heading}</h2>
              <RiAsterisk
                aria-hidden="true"
                className="absolute -top-2 -right-2 size-5 text-orange-500 md:size-10 lg:-right-14"
              />
            </div>
            <p className="text-base text-foreground/50">{description}</p>

            <Button
              nativeButton={false}
              render={
                ctaUrl.startsWith('/') ? (
                  <Link to={ctaUrl} />
                ) : (
                  <a href={ctaUrl} />
                )
              }
              variant="ghost"
              className="flex items-center justify-start gap-2"
            >
              <RiCornerDownRightLine
                aria-hidden="true"
                className="text-orange-500"
              />
              {ctaLabel}
            </Button>
          </div>
          <ul className="relative col-span-4 w-full lg:pl-22">
            {steps.map((step, index) => (
              <li
                key={step.step}
                className="relative flex flex-col justify-between gap-10 border-t py-8 md:flex-row lg:py-10"
              >
                <Illustration
                  aria-hidden="true"
                  className="absolute top-4 right-0"
                />

                <div className="flex size-12 shrink-0 items-center justify-center bg-muted px-4 py-1 tracking-tighter">
                  0{index + 1}
                </div>
                <div className="flex-1">
                  <h3 className="mb-4 text-2xl font-semibold tracking-tighter lg:text-3xl">
                    {step.title}
                  </h3>
                  <p className="text-foreground/50">{step.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export { Process1 }

function Illustration(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="22"
      height="20"
      viewBox="0 0 22 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <line
        x1="0.607422"
        y1="2.57422"
        x2="21.5762"
        y2="2.57422"
        stroke="#FF0000"
        strokeWidth="4"
      />
      <line
        x1="19.5762"
        y1="19.624"
        x2="19.5762"
        y2="4.57422"
        stroke="#FF0000"
        strokeWidth="4"
      />
    </svg>
  )
}
