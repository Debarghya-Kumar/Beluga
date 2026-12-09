import { PAGE_TABS_BY_PATH } from '@/routes/page-tabs'
import { ROUTES } from '@/routes/paths'

export type DashboardRoleKey = 'student' | 'provider' | 'admin'

export type NavIconName =
  | 'dashboard'
  | 'courses'
  | 'helperAi'
  | 'roles'
  | 'profile'
  | 'trainers'
  | 'feedback'
  | 'pendingReview'
  | 'kicked'
  | 'students'
  | 'courseProviders'

export interface RoleNavSubItem {
  title: string
  url: string
}

export interface RoleNavItem {
  title: string
  url: string
  icon: NavIconName
  subItems?: RoleNavSubItem[]
}

export const ROLE_META: Record<
  DashboardRoleKey,
  { label: string; defaultRoute: string }
> = {
  student: {
    label: 'Student',
    defaultRoute: ROUTES.student.dashboard,
  },
  provider: {
    label: 'Course Provider',
    defaultRoute: ROUTES.provider.dashboard,
  },
  admin: {
    label: 'Admin',
    defaultRoute: ROUTES.admin.dashboard,
  },
}

function getSubItemsForRoute(url: string): RoleNavSubItem[] | undefined {
  const tabsConfig = PAGE_TABS_BY_PATH[url]
  if (!tabsConfig || tabsConfig.tabs.length === 0) return undefined
  return tabsConfig.tabs.map((tab) => ({
    title: tab.label,
    url: `${url}?tab=${tab.value}`,
  }))
}

function buildRoleNav(
  items: ReadonlyArray<Omit<RoleNavItem, 'subItems'>>,
): RoleNavItem[] {
  return items.map((item) => ({
    ...item,
    subItems: getSubItemsForRoute(item.url),
  }))
}

export const ROLE_NAV_ITEMS: Record<DashboardRoleKey, RoleNavItem[]> = {
  student: buildRoleNav([
    {
      title: 'Dashboard',
      url: ROUTES.student.dashboard,
      icon: 'dashboard',
    },
    {
      title: 'All Roles',
      url: ROUTES.student.allRoles,
      icon: 'roles',
    },
    {
      title: 'Courses',
      url: ROUTES.student.courses,
      icon: 'courses',
    },
    {
      title: 'Helper AI',
      url: ROUTES.student.helperAi,
      icon: 'helperAi',
    },
    {
      title: 'Feedback',
      url: ROUTES.student.feedback,
      icon: 'feedback',
    },
  ]),
  provider: buildRoleNav([
    { title: 'Dashboard', url: ROUTES.provider.dashboard, icon: 'dashboard' },
    { title: 'Courses', url: ROUTES.provider.courses, icon: 'courses' },
    { title: 'Trainers', url: ROUTES.provider.trainers, icon: 'trainers' },
    { title: 'All Roles', url: ROUTES.provider.allRoles, icon: 'roles' },
    { title: 'Feedback', url: ROUTES.provider.feedback, icon: 'feedback' },
  ]),
  admin: buildRoleNav([
    {
      title: 'Dashboard',
      url: ROUTES.admin.dashboard,
      icon: 'dashboard',
    },
    {
      title: 'Pending Review',
      url: ROUTES.admin.pendingReview,
      icon: 'pendingReview',
    },
    {
      title: 'Course Providers',
      url: ROUTES.admin.courseProviders,
      icon: 'courseProviders',
    },
    { title: 'Students', url: ROUTES.admin.students, icon: 'students' },
    { title: 'Kicked', url: ROUTES.admin.kicked, icon: 'kicked' },
    { title: 'Feedback', url: ROUTES.admin.feedback, icon: 'feedback' },
  ]),
}

const EXTRA_PAGE_TITLES: Record<string, string> = {
  [ROUTES.student.profile]: 'Profile',
  [ROUTES.provider.profile]: 'Profile',
}

export function getRoleFromPathname(pathname: string): DashboardRoleKey {
  if (pathname.startsWith('/provider')) return 'provider'
  if (pathname.startsWith('/admin')) return 'admin'
  return 'student'
}

export function getPageTitleFromPathname(pathname: string): string {
  const role = getRoleFromPathname(pathname)
  const match = ROLE_NAV_ITEMS[role].find((item) => item.url === pathname)
  return match?.title ?? EXTRA_PAGE_TITLES[pathname] ?? ROLE_META[role].label
}
