import { PROVIDER_ACCOUNT_EMAIL } from '@/features/provider/profile/provider-profile-data'
import { STUDENT_ACCOUNT_EMAIL } from '@/features/student/profile/student-profile-data'
import type { DashboardRoleKey } from '@/routes/navigation'
import { ROUTES } from '@/routes/paths'

const ACCOUNT_ROLES_STORAGE_KEY = 'skilltrack-registered-account-roles'

export interface ResolvedAccountAccess {
  role: DashboardRoleKey
  route: string
  portalName: string
}

const PORTAL_ACCESS_BY_ROLE: Record<DashboardRoleKey, ResolvedAccountAccess> = {
  student: {
    role: 'student',
    route: ROUTES.student.dashboard,
    portalName: 'Student Dashboard',
  },
  provider: {
    role: 'provider',
    route: ROUTES.provider.dashboard,
    portalName: 'Provider Dashboard',
  },
  admin: {
    role: 'admin',
    route: ROUTES.admin.dashboard,
    portalName: 'Admin Dashboard',
  },
}

const BUILTIN_ROLE_BY_EMAIL: Record<string, DashboardRoleKey> = {
  [STUDENT_ACCOUNT_EMAIL.toLowerCase()]: 'student',
  'amitendu.dev@skilltrack.local': 'student',
  [PROVIDER_ACCOUNT_EMAIL.toLowerCase()]: 'provider',
  'ops@apexcloud.academy': 'provider',
  'admin@skilltrack.local': 'admin',
  'admin@skilltrack.gov': 'admin',
}

function readStoredAccountRoles(): Record<string, DashboardRoleKey> {
  try {
    const raw = localStorage.getItem(ACCOUNT_ROLES_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }
    return parsed as Record<string, DashboardRoleKey>
  } catch {
    return {}
  }
}

export function registerAccountAccess(
  email: string,
  role: Extract<DashboardRoleKey, 'student' | 'provider'>,
): void {
  const normalized = email.trim().toLowerCase()
  if (!normalized) return
  try {
    const existing = readStoredAccountRoles()
    existing[normalized] = role
    localStorage.setItem(ACCOUNT_ROLES_STORAGE_KEY, JSON.stringify(existing))
  } catch {
    // Ignore storage quota or access errors in restricted environments
  }
}

export function resolveAccountAccess(email: string): ResolvedAccountAccess {
  const normalized = email.trim().toLowerCase()
  const storedRoles = readStoredAccountRoles()
  const registeredRole = storedRoles[normalized]
  if (registeredRole && PORTAL_ACCESS_BY_ROLE[registeredRole]) {
    return PORTAL_ACCESS_BY_ROLE[registeredRole]
  }

  const builtinRole = BUILTIN_ROLE_BY_EMAIL[normalized]
  if (builtinRole) {
    return PORTAL_ACCESS_BY_ROLE[builtinRole]
  }

  const [localPart = '', domain = ''] = normalized.split('@')
  if (
    localPart === 'admin' ||
    localPart.startsWith('admin.') ||
    localPart.startsWith('admin+') ||
    domain.endsWith('.gov')
  ) {
    return PORTAL_ACCESS_BY_ROLE.admin
  }

  if (
    localPart === 'provider' ||
    localPart.startsWith('provider.') ||
    localPart.startsWith('provider+') ||
    domain.includes('academy') ||
    domain.includes('polytechnic') ||
    domain.includes('training')
  ) {
    return PORTAL_ACCESS_BY_ROLE.provider
  }

  return PORTAL_ACCESS_BY_ROLE.student
}
