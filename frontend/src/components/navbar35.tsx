import { useState, type ReactNode } from 'react'
import {
  RiAwardLine,
  RiBookOpenLine,
  RiBriefcaseLine,
  RiBuildingLine,
  RiMenuLine,
  RiMoonLine,
  RiQuestionLine,
  RiShieldCheckLine,
  RiSparkling2Line,
  RiSunLine,
  RiUserSearchLine,
} from '@remixicon/react'
import { cn } from 'cn'
import { Link, useLocation } from 'react-router-dom'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useTheme } from '@/hooks/useTheme'
import { ROUTES } from '@/routes/paths'

export interface Navbar35MenuItem {
  title: string
  url: string
  description?: string
  icon?: ReactNode
  items?: Navbar35MenuItem[]
}

export interface Navbar35Props {
  className?: string
  logo: {
    url: string
    src: string
    alt: string
    title: string
    className?: string
  }
  menu: Navbar35MenuItem[]
  auth: {
    login: {
      title: string
      url: string
    }
    signup: {
      title: string
      url: string
    }
  }
}

const defaultProps: Navbar35Props = {
  logo: {
    url: ROUTES.public.home,
    src: '/beluga-logo.svg',
    alt: 'Beluga logo',
    title: 'Beluga',
  },
  menu: [
    { title: 'Home', url: ROUTES.public.home },
    {
      title: 'Features',
      url: ROUTES.public.features,
      items: [
        {
          title: 'Platform Overview',
          description:
            'Core outcome tracking, Helper AI, and quarterly follow-ups',
          icon: <RiSparkling2Line className="size-5 shrink-0" />,
          url: ROUTES.public.features,
        },
        {
          title: 'Skill Gap Matching',
          description:
            'Benchmark resume tokens against live IT career requirements',
          icon: <RiUserSearchLine className="size-5 shrink-0" />,
          url: ROUTES.public.features,
        },
        {
          title: 'System Architecture',
          description:
            'Accountability across learners, trainers, and quarterly check-ins',
          icon: <RiBuildingLine className="size-5 shrink-0" />,
          url: ROUTES.public.features,
        },
        {
          title: 'Trust & Privacy',
          description:
            'Consent-first follow-up controls and verified provider governance',
          icon: <RiShieldCheckLine className="size-5 shrink-0" />,
          url: ROUTES.public.about,
        },
      ],
    },
    {
      title: 'Courses & Roles',
      url: ROUTES.public.courses,
      items: [
        {
          title: 'Public Course Catalog',
          description:
            'Browse active skill-tagged programs with zero login required',
          icon: <RiBookOpenLine className="size-5 shrink-0" />,
          url: ROUTES.public.courses,
        },
        {
          title: 'Target IT Roles',
          description:
            'Explore industry role skill matrices and pay benchmarks',
          icon: <RiBriefcaseLine className="size-5 shrink-0" />,
          url: `${ROUTES.public.courses}#roles`,
        },
        {
          title: 'Verified Providers',
          description:
            'Discover accredited private academies and public polytechnics',
          icon: <RiAwardLine className="size-5 shrink-0" />,
          url: `${ROUTES.public.courses}#providers`,
        },
        {
          title: 'Educators & Team',
          description:
            'Meet the institute leads, mentors, and outcome advisors',
          icon: <RiQuestionLine className="size-5 shrink-0" />,
          url: ROUTES.public.about,
        },
      ],
    },
    {
      title: 'Reviews',
      url: ROUTES.public.reviews,
    },
    {
      title: 'About',
      url: ROUTES.public.about,
    },
  ],
  auth: {
    login: { title: 'Login', url: ROUTES.public.login },
    signup: { title: 'Sign up', url: ROUTES.public.register },
  },
}

function isInternalRoute(url: string): boolean {
  return url.startsWith('/')
}

function NavTarget({
  url,
  className,
  children,
  onClick,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  url: string
}) {
  if (isInternalRoute(url)) {
    return (
      <Link to={url} className={className} onClick={onClick} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <a href={url} className={className} onClick={onClick} {...rest}>
      {children}
    </a>
  )
}

function SubMenuItemBody({ item }: { item: Navbar35MenuItem }) {
  return (
    <>
      <div className="mt-0.5 text-foreground" aria-hidden="true">
        {item.icon}
      </div>
      <div>
        <div className="text-sm font-semibold">{item.title}</div>
        {item.description ? (
          <p className="mt-1 text-sm leading-snug text-muted-foreground">
            {item.description}
          </p>
        ) : null}
      </div>
    </>
  )
}

function renderMenuItem(item: Navbar35MenuItem, currentPath: string) {
  if (item.items && item.items.length > 0) {
    const isSectionActive = currentPath === item.url
    return (
      <NavigationMenuItem key={item.title}>
        <NavigationMenuTrigger
          className={cn(
            isSectionActive &&
              'bg-muted/60 text-foreground underline decoration-primary decoration-2 underline-offset-4',
          )}
        >
          {item.title}
        </NavigationMenuTrigger>
        <NavigationMenuContent className="flex flex-col gap-0.5 bg-popover text-popover-foreground">
          {item.items.map((subItem) => (
            <NavigationMenuLink
              key={subItem.title}
              closeOnClick
              render={<NavTarget url={subItem.url} />}
              className="flex min-w-80 w-80 flex-row items-start gap-4 rounded-md p-3 leading-none no-underline transition-colors outline-none select-none hover:bg-muted hover:text-accent-foreground"
            >
              <SubMenuItemBody item={subItem} />
            </NavigationMenuLink>
          ))}
        </NavigationMenuContent>
      </NavigationMenuItem>
    )
  }

  const isActive = currentPath === item.url
  return (
    <NavigationMenuItem key={item.title}>
      <NavigationMenuLink
        active={isActive}
        aria-current={isActive ? 'page' : undefined}
        render={<NavTarget url={item.url} />}
        className={cn(
          'group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-accent-foreground',
          isActive &&
            'bg-muted/60 text-foreground underline decoration-primary decoration-2 underline-offset-4',
        )}
      >
        {item.title}
      </NavigationMenuLink>
    </NavigationMenuItem>
  )
}

function renderMobileMenuItem(
  item: Navbar35MenuItem,
  currentPath: string,
  onNavigate: () => void,
) {
  if (item.items && item.items.length > 0) {
    return (
      <AccordionItem key={item.title} value={item.title} className="border-b-0">
        <AccordionTrigger className="py-0 text-base font-semibold hover:no-underline">
          {item.title}
        </AccordionTrigger>
        <AccordionContent className="mt-2 pb-0">
          <div className="flex flex-col gap-1">
            {item.items.map((subItem) => (
              <NavTarget
                key={subItem.title}
                url={subItem.url}
                onClick={onNavigate}
                className="flex flex-row items-start gap-3 rounded-md p-3 leading-none no-underline transition-colors outline-none select-none hover:bg-muted hover:text-accent-foreground"
              >
                <SubMenuItemBody item={subItem} />
              </NavTarget>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    )
  }

  const isActive = currentPath === item.url
  return (
    <NavTarget
      key={item.title}
      url={item.url}
      onClick={onNavigate}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'text-base font-semibold',
        isActive &&
          'underline decoration-primary decoration-2 underline-offset-4',
      )}
    >
      {item.title}
    </NavTarget>
  )
}

function Navbar35({ className, ...props }: Partial<Navbar35Props>) {
  const { pathname } = useLocation()
  const { resolvedTheme, setTheme } = useTheme()
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
  const [sheetOpenedPath, setSheetOpenedPath] = useState<string | null>(null)
  const sheetOpen = sheetOpenedPath === pathname
  const closeSheet = () => setSheetOpenedPath(null)

  const { logo, menu, auth } = {
    ...defaultProps,
    ...props,
  }

  return (
    <div className={cn('py-4', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <nav
          aria-label="Primary"
          className="hidden grid-cols-[1fr_auto_1fr] items-center lg:grid"
        >
          <NavTarget
            url={logo.url}
            className="flex items-center justify-self-start"
          >
            <span className="text-lg font-semibold tracking-tighter">
              {logo.title}
            </span>
          </NavTarget>

          <NavigationMenu className="justify-self-center">
            <NavigationMenuList>
              {menu.map((item) => renderMenuItem(item, pathname))}
            </NavigationMenuList>
          </NavigationMenu>

          <div className="flex items-center gap-2 justify-self-end">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Switch to ${nextTheme} mode`}
              onClick={() => setTheme(nextTheme)}
            >
              {resolvedTheme === 'dark' ? (
                <RiSunLine className="size-4" aria-hidden="true" />
              ) : (
                <RiMoonLine className="size-4" aria-hidden="true" />
              )}
            </Button>
            <Button
              nativeButton={false}
              render={<NavTarget url={auth.login.url} />}
              variant="outline"
              size="sm"
            >
              {auth.login.title}
            </Button>
            <Button
              nativeButton={false}
              render={<NavTarget url={auth.signup.url} />}
              size="sm"
            >
              {auth.signup.title}
            </Button>
          </div>
        </nav>

        <div className="block lg:hidden">
          <div className="flex items-center justify-between">
            <NavTarget url={logo.url} className="flex items-center">
              <span className="text-lg font-semibold tracking-tighter">
                {logo.title}
              </span>
            </NavTarget>

            <Sheet
              open={sheetOpen}
              onOpenChange={(open) =>
                setSheetOpenedPath(open ? pathname : null)
              }
            >
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Open navigation menu"
                  />
                }
              >
                <RiMenuLine className="size-4" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent className="overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>
                    <NavTarget
                      url={logo.url}
                      onClick={closeSheet}
                      className="flex items-center"
                    >
                      <span>{logo.title}</span>
                    </NavTarget>
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Public site navigation links
                  </SheetDescription>
                </SheetHeader>
                <nav
                  aria-label="Mobile"
                  className="flex flex-col gap-6 p-4"
                >
                  <Accordion className="flex w-full flex-col gap-4">
                    {menu.map((item) =>
                      renderMobileMenuItem(item, pathname, closeSheet),
                    )}
                  </Accordion>

                  <div className="flex flex-col gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setTheme(nextTheme)}
                      className="justify-start gap-2"
                    >
                      {resolvedTheme === 'dark' ? (
                        <RiSunLine className="size-4" aria-hidden="true" />
                      ) : (
                        <RiMoonLine className="size-4" aria-hidden="true" />
                      )}
                      <span>
                        {resolvedTheme === 'dark'
                          ? 'Switch to light mode'
                          : 'Switch to dark mode'}
                      </span>
                    </Button>
                    <Button
                      nativeButton={false}
                      render={
                        <NavTarget url={auth.login.url} onClick={closeSheet} />
                      }
                      variant="outline"
                    >
                      {auth.login.title}
                    </Button>
                    <Button
                      nativeButton={false}
                      render={
                        <NavTarget
                          url={auth.signup.url}
                          onClick={closeSheet}
                        />
                      }
                    >
                      {auth.signup.title}
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </div>
  )
}

export { Navbar35 }
