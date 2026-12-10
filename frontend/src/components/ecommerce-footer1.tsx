import { Fragment, useId, useState, type ComponentType } from 'react'
import { RiMailLine, RiPhoneLine, RiTimeLine } from '@remixicon/react'
import { cn } from 'cn'
import { Link } from 'react-router-dom'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ROUTES } from '@/routes/paths'

const CURRENT_YEAR = new Date().getFullYear()

export interface FooterNewsletterData {
  title?: string
  description?: string
}

export interface FooterLink {
  text: string
  link: string
}

export interface FooterLinksSectionData {
  title: string
  items: FooterLink[]
}

export interface SocialIcon {
  title: string
  src: string
  className?: string
}

export interface SocialLink {
  link: string
  icon: SocialIcon
}

const LINK_TYPES = {
  NO_LINK: 'NO_LINK',
  PHONE_LINK: 'PHONE_LINK',
  EMAIL_LINK: 'EMAIL_LINK',
} as const

export type LinkTypes = keyof typeof LINK_TYPES

export interface ContactLink {
  icon: ComponentType<{ className?: string }>
  text: string
  type: LinkTypes
  link?: string
}

export interface ContactLinks {
  contactDetails: ContactLink[]
  socialMedia: SocialLink[]
}

export interface EcommerceFooter1Props {
  newsletter?: FooterNewsletterData
  footerLinks?: FooterLinksSectionData[]
  contactLinks?: ContactLinks
  className?: string
}

const NEWSLETTER_DATA: FooterNewsletterData = {
  title: 'Beluga Digest',
  description:
    'Join our digest for monthly skill-demand briefs, new verified IT courses, and quarterly outcome highlights.',
}

const FOOTER_LINKS: FooterLinksSectionData[] = [
  {
    title: 'Platform',
    items: [
      { text: 'Home', link: ROUTES.public.home },
      { text: 'Features & Helper AI', link: ROUTES.public.features },
      { text: 'Courses & Roles', link: ROUTES.public.courses },
      { text: 'Outcomes & Reviews', link: ROUTES.public.reviews },
    ],
  },
  {
    title: 'Governance & Access',
    items: [
      { text: 'About & Standards', link: ROUTES.public.about },
      { text: 'Privacy & Consent', link: `${ROUTES.public.about}#standards` },
      { text: 'Sign In', link: ROUTES.public.login },
      { text: 'Get Started', link: ROUTES.public.register },
    ],
  },
]

const SOCIAL_ICONS = {
  facebook: {
    title: 'Facebook',
    src: 'https://cdn.shadcnblocks.com/shadcnblocks/block/logos/facebook-icon.svg',
  },
  x: {
    title: 'X',
    src: 'https://cdn.shadcnblocks.com/shadcnblocks/block/logos/x.svg',
    className: 'dark:invert',
  },
  instagram: {
    title: 'Instagram',
    src: 'https://cdn.shadcnblocks.com/shadcnblocks/block/logos/instagram-icon.svg',
  },
}

const CONTACT_LINKS: ContactLinks = {
  contactDetails: [
    {
      icon: RiMailLine,
      text: 'support@beluga.local',
      link: 'support@beluga.local',
      type: LINK_TYPES.EMAIL_LINK,
    },
    {
      icon: RiPhoneLine,
      text: '+91 80 4123 9000',
      link: '+918041239000',
      type: LINK_TYPES.PHONE_LINK,
    },
    {
      icon: RiTimeLine,
      text: 'Monday – Friday, 9 am – 6 pm IST',
      type: LINK_TYPES.NO_LINK,
    },
  ],
  socialMedia: [
    { icon: SOCIAL_ICONS.facebook, link: ROUTES.public.about },
    { icon: SOCIAL_ICONS.x, link: ROUTES.public.reviews },
    { icon: SOCIAL_ICONS.instagram, link: ROUTES.public.courses },
  ],
}

const newsletterFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
})

function FooterNavTarget({
  to,
  className,
  children,
}: {
  to: string
  className?: string
  children: React.ReactNode
}) {
  if (to.startsWith('/')) {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <a href={to} className={className}>
      {children}
    </a>
  )
}

function NewsletterSection({ title, description }: FooterNewsletterData) {
  const emailId = useId()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [subscribed, setSubscribed] = useState(false)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = newsletterFormSchema.safeParse({ email })
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? 'Please enter a valid email address',
      )
      return
    }
    setError(null)
    setEmail('')
    setSubscribed(true)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="font-sans text-3xl leading-none font-medium">
          {title}
        </h3>
        <p className="leading-normal font-light text-muted-foreground">
          {description}
        </p>
      </div>
      {subscribed ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg bg-muted px-4 py-3 text-sm font-medium"
        >
          Subscribed to Beluga Digest updates.
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor={emailId} className="sr-only">
              Email Address
            </FieldLabel>
            <Input
              id={emailId}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (error) setError(null)
              }}
              aria-invalid={Boolean(error)}
              placeholder="Email Address"
            />
            {error ? <FieldError>{error}</FieldError> : null}
          </Field>
          <Button type="submit" className="w-full">
            Subscribe
          </Button>
        </form>
      )}
    </div>
  )
}

function FooterLinksSection({
  sections,
}: {
  sections: FooterLinksSectionData[]
}) {
  return (
    <Fragment>
      {sections.map(({ title, items }) => (
        <div key={title}>
          <h2 className="mb-6 text-sm leading-tight font-medium text-muted-foreground uppercase">
            {title}
          </h2>
          <ul className="space-y-3">
            {items.map(({ text, link }) => (
              <li key={text}>
                <FooterNavTarget
                  to={link}
                  className="text-sm underline-offset-4 hover:underline"
                >
                  {text}
                </FooterNavTarget>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Fragment>
  )
}

function ContactSection({ links }: { links: ContactLinks }) {
  const { socialMedia, contactDetails } = links

  return (
    <div>
      <h2 className="mb-6 text-sm leading-tight font-medium text-muted-foreground uppercase">
        Contact
      </h2>
      <div className="space-y-6">
        <ul className="space-y-3 text-sm">
          {contactDetails.map((item) => {
            const Icon = item.icon
            return (
              <li className="flex items-center gap-3" key={item.text}>
                <Icon className="size-4 shrink-0 basis-4" aria-hidden="true" />
                <div className="flex-1">
                  {item.type === LINK_TYPES.NO_LINK ? (
                    <p>{item.text}</p>
                  ) : (
                    <a
                      href={
                        item.type === LINK_TYPES.EMAIL_LINK
                          ? `mailto:${item.link}`
                          : `tel:${item.link}`
                      }
                      className="underline-offset-4 hover:underline"
                    >
                      {item.text}
                    </a>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
        <ul className="flex flex-wrap gap-3">
          {socialMedia.map(({ icon, link }) => (
            <li key={icon.title}>
              <Button
                nativeButton={false}
                render={
                  link.startsWith('/') ? (
                    <Link to={link} aria-label={icon.title} />
                  ) : (
                    <a href={link} aria-label={icon.title} />
                  )
                }
                size="icon-lg"
                variant="outline"
              >
                <img
                  className={cn('size-5', icon.className)}
                  alt={icon.title}
                  src={icon.src}
                />
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function EcommerceFooter1({
  newsletter = NEWSLETTER_DATA,
  footerLinks = FOOTER_LINKS,
  contactLinks = CONTACT_LINKS,
  className,
}: EcommerceFooter1Props) {
  return (
    <footer className={cn('border-t bg-muted/30 pt-8 pb-8 xl:pt-12', className)}>
      <div className="container mx-auto space-y-10 px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-x-16 gap-y-8 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <NewsletterSection {...newsletter} />
          </div>
          <FooterLinksSection sections={footerLinks} />
          <ContactSection links={contactLinks} />
        </div>
        <div>
          <div className="flex items-center justify-between gap-4 md:gap-12.5">
            <Separator className="flex-1" />
            <div className="shrink-0">
              <Link
                to={ROUTES.public.home}
                className="text-base font-semibold tracking-tight text-foreground"
              >
                Beluga
              </Link>
            </div>
            <Separator className="flex-1" />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-muted-foreground max-md:text-xs">
            Copyright © {CURRENT_YEAR} Beluga Platform
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <img
                src="https://cdn.shadcnblocks.com/shadcnblocks/block/ecommerce/payment-methods/visa.svg"
                alt="Visa"
                loading="lazy"
                className="h-6"
              />
              <img
                src="https://cdn.shadcnblocks.com/shadcnblocks/block/ecommerce/payment-methods/mastercard.svg"
                alt="Mastercard"
                loading="lazy"
                className="h-6"
              />
              <img
                src="https://cdn.shadcnblocks.com/shadcnblocks/block/ecommerce/payment-methods/amex.svg"
                alt="American Express"
                loading="lazy"
                className="h-6"
              />
              <img
                src="https://cdn.shadcnblocks.com/shadcnblocks/block/ecommerce/payment-methods/paypal.svg"
                alt="PayPal"
                loading="lazy"
                className="h-6"
              />
            </div>
            <Select defaultValue="english">
              <SelectTrigger
                size="sm"
                aria-label="Select language"
                className="h-8 w-28 text-xs"
              >
                <SelectValue placeholder="Select a Language..." />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectGroup>
                  <SelectItem value="english">English</SelectItem>
                  <SelectItem value="français">Français</SelectItem>
                  <SelectItem value="arabic">Arabic</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </footer>
  )
}

export { EcommerceFooter1 }
