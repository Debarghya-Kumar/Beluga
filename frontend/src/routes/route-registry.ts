import type { ComponentType } from 'react'
import {
  RiAwardLine,
  RiBookOpenLine,
  RiBriefcaseLine,
  RiBuildingLine,
  RiChat3Line,
  RiCheckLine,
  RiFeedbackLine,
  RiFileCheckLine,
  RiFilePdf2Line,
  RiFolderLine,
  RiForbidLine,
  RiGraduationCapLine,
  RiMapPinLine,
  RiPhoneLine,
  RiSparklingLine,
  RiStarFill,
  RiTimeLine,
  RiUserLine,
} from '@remixicon/react'

export const ROUTES = {
	public: {
		home: "/",
		login: "/login",
		register: "/register",
	},
	student: {
		courses: "/student/courses",
		helperAi: "/student/helper-ai",
		dashboard: "/student/dashboard",
		profile: "/student/profile",
		allRoles: "/student/roles",
		feedback: "/student/feedback",
	},
	provider: {
		dashboard: "/provider/dashboard",
		courses: "/provider/courses",
		trainers: "/provider/trainers",
		allRoles: "/provider/roles",
		profile: "/provider/profile",
		feedback: "/provider/feedback",
	},
	admin: {
		dashboard: "/admin/dashboard",
		pendingReview: "/admin/pending-review",
		kicked: "/admin/kicked",
		students: "/admin/students",
		courseProviders: "/admin/course-providers",
		feedback: "/admin/feedback",
	},
} as const;

export type PageTabIcon = ComponentType<{ className?: string }>

export interface PageTabDefinition {
  value: string
  label: string
  tooltip: string
  icon: PageTabIcon
}

export interface PageTabsConfig {
  id: string
  defaultTab: string
  tabs: ReadonlyArray<PageTabDefinition>
}

const STUDENT_FEEDBACK_TABS: PageTabsConfig = {
  id: 'student-feedback',
  defaultTab: 'all',
  tabs: [
    {
      value: 'all',
      label: 'All Feedback',
      tooltip: 'View platform feedback from students and course providers',
      icon: RiFeedbackLine,
    },
    {
      value: 'students',
      label: 'Students',
      tooltip: 'Filter feedback submitted by students',
      icon: RiGraduationCapLine,
    },
    {
      value: 'providers',
      label: 'Providers',
      tooltip: 'Filter feedback submitted by course providers',
      icon: RiBuildingLine,
    },
    {
      value: 'mine',
      label: 'My Submissions',
      tooltip: 'Feedback items submitted under your student account',
      icon: RiUserLine,
    },
  ],
}

const PROVIDER_FEEDBACK_TABS: PageTabsConfig = {
  id: 'provider-feedback',
  defaultTab: 'reviews',
  tabs: [
    {
      value: 'reviews',
      label: 'Course Reviews',
      tooltip: 'Inspect student ratings and comments across your own courses',
      icon: RiStarFill,
    },
    {
      value: 'sent',
      label: 'Feedback to Admin',
      tooltip: 'Send platform feedback to Admin and view your submitted items',
      icon: RiFeedbackLine,
    },
  ],
}

const ADMIN_FEEDBACK_TABS: PageTabsConfig = {
  id: 'admin-feedback',
  defaultTab: 'all',
  tabs: [
    {
      value: 'all',
      label: 'All Feedback',
      tooltip: 'Review feedback from all students and course providers',
      icon: RiFeedbackLine,
    },
    {
      value: 'students',
      label: 'Students',
      tooltip: 'Review feedback submitted by students',
      icon: RiGraduationCapLine,
    },
    {
      value: 'providers',
      label: 'Providers',
      tooltip: 'Review feedback submitted by course providers',
      icon: RiBuildingLine,
    },
    {
      value: 'pending',
      label: 'Needs Review',
      tooltip: 'Items awaiting Admin status or review notes',
      icon: RiTimeLine,
    },
  ],
}

const ADMIN_PENDING_REVIEW_TABS: PageTabsConfig = {
  id: 'admin-pending-review',
  defaultTab: 'queue',
  tabs: [
    {
      value: 'queue',
      label: 'Awaiting Review',
      tooltip: 'Audit pending course provider registrations and approve or reject accounts',
      icon: RiTimeLine,
    },
    {
      value: 'history',
      label: 'Review Log',
      tooltip: 'Browse approved and rejected provider registration decisions',
      icon: RiFileCheckLine,
    },
  ],
}

const ADMIN_KICKED_TABS: PageTabsConfig = {
  id: 'admin-kicked',
  defaultTab: 'all',
  tabs: [
    {
      value: 'all',
      label: 'All Kicked',
      tooltip: 'Inspect all kicked course providers and students with audit reasons',
      icon: RiForbidLine,
    },
    {
      value: 'providers',
      label: 'Providers',
      tooltip: 'Filter platform-kicked course providers and restore accounts',
      icon: RiBuildingLine,
    },
    {
      value: 'students',
      label: 'Students',
      tooltip: 'Filter platform-kicked students and restore accounts',
      icon: RiGraduationCapLine,
    },
  ],
}

export const PAGE_TABS_BY_PATH: Record<string, PageTabsConfig> = {
  [ROUTES.student.dashboard]: {
    id: 'student-dashboard',
    defaultTab: 'enrolled',
    tabs: [
      {
        value: 'enrolled',
        label: 'Enrolled Courses',
        tooltip: 'View active, finished, and kicked courses',
        icon: RiBookOpenLine,
      },
      {
        value: 'skills',
        label: 'Skills',
        tooltip: 'Track skill coverage and missing skills',
        icon: RiSparklingLine,
      },
      {
        value: 'roles',
        label: 'Roles',
        tooltip: 'Manage target career roles',
        icon: RiBriefcaseLine,
      },
      {
        value: 'certificates',
        label: 'Certificates',
        tooltip: 'Browse earned and external certificates',
        icon: RiAwardLine,
      },
      {
        value: 'projects',
        label: 'Projects',
        tooltip: 'Manage portfolio projects',
        icon: RiFolderLine,
      },
      {
        value: 'resumes',
        label: 'Resumes',
        tooltip: 'Upload and manage resumes',
        icon: RiFilePdf2Line,
      },
    ],
  },
  [ROUTES.student.courses]: {
    id: 'student-courses',
    defaultTab: 'all',
    tabs: [
      {
        value: 'all',
        label: 'All Courses',
        tooltip: 'Browse the full course catalog',
        icon: RiBookOpenLine,
      },
      {
        value: 'recommended',
        label: 'Recommendations',
        tooltip: 'Courses tailored to your skill gaps',
        icon: RiSparklingLine,
      },
      {
        value: 'providers',
        label: 'Course Providers',
        tooltip: 'Explore verified training providers',
        icon: RiBuildingLine,
      },
    ],
  },
  [ROUTES.student.allRoles]: {
    id: 'student-all-roles',
    defaultTab: 'all',
    tabs: [
      {
        value: 'all',
        label: 'Browse Roles',
        tooltip: 'Browse career roles by pay and experience',
        icon: RiBriefcaseLine,
      },
      {
        value: 'goals',
        label: 'Goal Roles',
        tooltip: 'Review selected goal roles',
        icon: RiCheckLine,
      },
      {
        value: 'skills',
        label: 'Skills Matrix',
        tooltip: 'Compare required skills across roles',
        icon: RiSparklingLine,
      },
    ],
  },
  [ROUTES.student.helperAi]: {
    id: 'student-helper-ai',
    defaultTab: 'chat',
    tabs: [
      {
        value: 'chat',
        label: 'AI Chat',
        tooltip: 'Chat with Beluga AI across your profile and courses',
        icon: RiChat3Line,
      },
      {
        value: 'gap-check',
        label: 'Skill-Gap Check',
        tooltip: 'Scan resumes against target career roles',
        icon: RiSparklingLine,
      },
      {
        value: 'suggestions',
        label: 'Course Suggestions',
        tooltip: 'View courses ranked by missing role skills',
        icon: RiBookOpenLine,
      },
      {
        value: 'ats-score',
        label: 'ATS Score',
        tooltip: 'Score resume keywords, structure, and impact against a job description',
        icon: RiFileCheckLine,
      },
    ],
  },
  [ROUTES.student.profile]: {
    id: 'student-profile',
    defaultTab: 'personal',
    tabs: [
      {
        value: 'personal',
        label: 'Personal',
        tooltip: 'Personal identity and date of birth',
        icon: RiUserLine,
      },
      {
        value: 'education',
        label: 'Education',
        tooltip: 'Schools, degrees, and academic details',
        icon: RiGraduationCapLine,
      },
      {
        value: 'certifications',
        label: 'Certifications',
        tooltip: 'Course and external licenses or certificates',
        icon: RiAwardLine,
      },
      {
        value: 'employment',
        label: 'Employment',
        tooltip: 'Work status and current role',
        icon: RiBriefcaseLine,
      },
      {
        value: 'contact',
        label: 'Phone Numbers',
        tooltip: 'Primary and backup phone numbers',
        icon: RiPhoneLine,
      },
      {
        value: 'address',
        label: 'Address',
        tooltip: 'Residential address details',
        icon: RiMapPinLine,
      },
    ],
  },
  [ROUTES.provider.profile]: {
    id: 'provider-profile',
    defaultTab: 'organization',
    tabs: [
      {
        value: 'organization',
        label: 'Organization',
        tooltip: 'Organization name, owner, provider type, and website URL',
        icon: RiBuildingLine,
      },
      {
        value: 'contact',
        label: 'Phone Numbers',
        tooltip: 'Primary and secondary phone numbers',
        icon: RiPhoneLine,
      },
      {
        value: 'address',
        label: 'Address',
        tooltip: 'Registered address details',
        icon: RiMapPinLine,
      },
    ],
  },
  [ROUTES.student.feedback]: STUDENT_FEEDBACK_TABS,
  [ROUTES.provider.feedback]: PROVIDER_FEEDBACK_TABS,
  [ROUTES.admin.pendingReview]: ADMIN_PENDING_REVIEW_TABS,
  [ROUTES.admin.kicked]: ADMIN_KICKED_TABS,
  [ROUTES.admin.feedback]: ADMIN_FEEDBACK_TABS,
}

export function getPageTabsForPathname(pathname: string): PageTabsConfig | null {
  return PAGE_TABS_BY_PATH[pathname] ?? null
}

export function resolveActivePageTab(
  config: PageTabsConfig,
  rawTab: string | null,
): string {
  if (rawTab && config.tabs.some((tab) => tab.value === rawTab)) {
    return rawTab
  }
  return config.defaultTab
}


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
