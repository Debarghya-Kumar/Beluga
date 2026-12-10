import { Link } from 'react-router-dom'

import Aurora from '@/components/Aurora'
import { useTheme } from '@/hooks/useTheme'
import { ROUTES } from '@/routes/paths'

const CURRENT_YEAR = new Date().getFullYear()

interface FooterNavItem {
  label: string
  href: string
}

interface FooterColumn {
  title: string
  links: FooterNavItem[]
}

const FOOTER_COLUMNS: ReadonlyArray<FooterColumn> = [
  {
    title: 'Pages',
    links: [
      { label: 'Home', href: ROUTES.public.home },
      { label: 'Features', href: ROUTES.public.features },
      { label: 'Courses & Roles', href: ROUTES.public.courses },
      { label: 'Reviews', href: ROUTES.public.reviews },
      { label: 'About', href: ROUTES.public.about },
    ],
  },
  {
    title: 'Socials',
    links: [
      { label: 'GitHub', href: ROUTES.public.about },
      { label: 'Instagram', href: ROUTES.public.reviews },
      { label: 'X (Twitter)', href: ROUTES.public.reviews },
      { label: 'LinkedIn', href: ROUTES.public.about },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: ROUTES.public.about },
      { label: 'Terms of Service', href: ROUTES.public.about },
      { label: 'Cookie Policy', href: ROUTES.public.about },
    ],
  },
  {
    title: 'Register',
    links: [
      { label: 'Sign Up', href: ROUTES.public.register },
      { label: 'Login', href: ROUTES.public.login },
      {
        label: 'Provider Signup',
        href: `${ROUTES.public.register}?role=provider`,
      },
    ],
  },
]

function FooterLinkItem({ item }: { item: FooterNavItem }) {
  if (item.href.startsWith('/')) {
    return (
      <Link
        to={item.href}
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {item.label}
      </Link>
    )
  }
  return (
    <a
      href={item.href}
      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      {item.label}
    </a>
  )
}

export function BelugaFooter() {
  const { resolvedTheme } = useTheme()
  const isLight = resolvedTheme === 'light'

  return (
    <footer className="relative isolate overflow-hidden border-t border-border bg-background px-4 pt-16 pb-0 sm:px-6">
      <Aurora
        direction="bottom"
        colorStops={['#5227FF', '#7cff67', '#5227FF']}
        amplitude={1}
        blend={0.5}
        height={0.45}
        speed={1}
        glow={0.6}
        lightMode={isLight}
        opacity={isLight ? 0.45 : 0.75}
        className="pointer-events-none !absolute inset-0 -z-10"
      />
      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-12 lg:flex-row">
          <div className="max-w-xs space-y-4">
            <Link
              to={ROUTES.public.home}
              className="inline-flex items-center"
            >
              <span className="text-base font-semibold tracking-tight text-foreground">
                Beluga
              </span>
            </Link>
            <p className="text-xs text-muted-foreground">
              © copyright Beluga {CURRENT_YEAR}. All rights reserved.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 sm:gap-12 lg:gap-16">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="space-y-4">
                <h2 className="text-sm font-semibold text-foreground">
                  {column.title}
                </h2>
                <ul className="space-y-3">
                  {column.links.map((item) => (
                    <li key={item.label}>
                      <FooterLinkItem item={item} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="relative z-10 mt-14 flex justify-center pb-3 select-none"
        >
          <p className="bg-gradient-to-b from-foreground/85 via-foreground/65 to-foreground/35 bg-clip-text pb-[0.08em] text-center text-[clamp(4.5rem,20vw,14rem)] leading-none font-bold tracking-tight text-transparent">
            Beluga
          </p>
        </div>
      </div>
    </footer>
  )
}
