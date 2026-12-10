import { cn } from 'cn'
import { Link } from 'react-router-dom'

import { ROUTES } from '@/routes/paths'

const CURRENT_YEAR = new Date().getFullYear()

export interface FooterLink {
  name: string
  href: string
}

export interface FooterSection {
  title: string
  links: FooterLink[]
}

export interface FooterLogo {
  url: string
  src: string
  alt: string
  title: string
}

export interface FooterBasicProps {
  logo?: FooterLogo
  description?: string
  sections?: FooterSection[]
  copyright?: string
  legalLinks?: FooterLink[]
  className?: string
}

export interface Footer2Props extends FooterBasicProps {
  logoClassName?: string
}

type Props = Partial<Footer2Props>

const defaultProps: Footer2Props = {
  logo: {
    url: ROUTES.public.home,
    src: '/beluga-logo.svg',
    alt: 'Beluga logo',
    title: 'Beluga',
  },
  description:
    'Trainee outcome tracking, AI skill-gap analysis, and verified IT course discovery.',
  sections: [
    {
      title: 'Platform',
      links: [
        { name: 'Home', href: ROUTES.public.home },
        { name: 'Features', href: ROUTES.public.features },
        { name: 'How It Works', href: ROUTES.public.features },
        { name: 'Outcomes & Reviews', href: ROUTES.public.reviews },
      ],
    },
    {
      title: 'Programs',
      links: [
        { name: 'Courses & Roles', href: ROUTES.public.courses },
        { name: 'Target IT Roles', href: `${ROUTES.public.courses}#roles` },
        { name: 'Verified Providers', href: `${ROUTES.public.courses}#providers` },
      ],
    },
    {
      title: 'Organization',
      links: [
        { name: 'About Beluga', href: ROUTES.public.about },
        { name: 'Educators & Team', href: ROUTES.public.about },
      ],
    },
    {
      title: 'Account',
      links: [
        { name: 'Sign In', href: ROUTES.public.login },
        { name: 'Trainee Sign Up', href: `${ROUTES.public.register}?role=student` },
        {
          name: 'Provider Application',
          href: `${ROUTES.public.register}?role=provider`,
        },
      ],
    },
  ],
  copyright: `© ${CURRENT_YEAR} Beluga Platform. All rights reserved.`,
  legalLinks: [
    { name: 'Trust & Governance', href: ROUTES.public.about },
    { name: 'Privacy & Consent', href: ROUTES.public.about },
  ],
}

const MAX_SECTIONS = 4

function FooterAnchor({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  if (href.startsWith('/')) {
    return <Link to={href}>{children}</Link>
  }
  return <a href={href}>{children}</a>
}

function Footer2({
  logo = defaultProps.logo,
  description = defaultProps.description,
  sections = defaultProps.sections,
  copyright = defaultProps.copyright,
  legalLinks = defaultProps.legalLinks,
  className,
}: Props) {
  const visibleSections = (sections ?? []).slice(0, MAX_SECTIONS)

  return (
    <section className={cn('border-t bg-muted/20 py-20', className)}>
      <div className="container mx-auto px-4 sm:px-6">
        <footer>
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-6">
            <div className="col-span-2 mb-8 lg:mb-0">
              <div className="flex items-center lg:justify-start">
                <FooterAnchor href={logo?.url ?? ROUTES.public.home}>
                  <span className="text-base font-semibold tracking-tight text-foreground">
                    {logo?.title}
                  </span>
                </FooterAnchor>
              </div>
              <p className="mt-4 max-w-xs text-sm font-medium text-muted-foreground">
                {description}
              </p>
            </div>
            {visibleSections.map((section) => (
              <div key={section.title}>
                <h2 className="mb-4 text-sm font-semibold tracking-tight">
                  {section.title}
                </h2>
                <ul className="space-y-4 text-sm text-muted-foreground">
                  {section.links.map((link) => (
                    <li
                      key={link.name}
                      className="font-medium hover:text-primary"
                    >
                      <FooterAnchor href={link.href}>{link.name}</FooterAnchor>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-border pt-8 text-xs font-medium text-muted-foreground md:flex-row md:items-center">
            <p>{copyright}</p>
            <ul className="flex gap-4">
              {legalLinks?.map((link) => (
                <li key={link.name} className="underline hover:text-primary">
                  <FooterAnchor href={link.href}>{link.name}</FooterAnchor>
                </li>
              ))}
            </ul>
          </div>
        </footer>
      </div>
    </section>
  )
}

export { Footer2 }
