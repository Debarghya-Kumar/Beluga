import type { CatalogCareerRole } from '@/features/student/roles/student-roles-data'
import type { ProviderCourse } from '@/types/provider'

export interface ProviderEvaluatedRole {
  role: CatalogCareerRole
  coveredSkills: string[]
  missingSkills: string[]
  coveragePercent: number
  matchingCourses: ProviderCourse[]
}

/**
 * Evaluates market career roles against skills taught by available provider courses.
 */
export function evaluateRolesForProvider(
  roles: CatalogCareerRole[],
  courses: ProviderCourse[],
): ProviderEvaluatedRole[] {
  const availableCourses = courses.filter(
    (course) => course.status === 'AVAILABLE',
  )
  const coveredSkillKeys = new Set(
    availableCourses.flatMap((course) =>
      course.skills.map((skill) => skill.trim().toLowerCase()),
    ),
  )

  return roles.map((role) => {
    const requiredKeys = new Set(
      role.requiredSkills.map((skill) => skill.trim().toLowerCase()),
    )
    const coveredSkills = role.requiredSkills.filter((skill) =>
      coveredSkillKeys.has(skill.trim().toLowerCase()),
    )
    const missingSkills = role.requiredSkills.filter(
      (skill) => !coveredSkillKeys.has(skill.trim().toLowerCase()),
    )
    const coveragePercent =
      role.requiredSkills.length > 0
        ? Math.round((coveredSkills.length / role.requiredSkills.length) * 100)
        : 0

    const matchingCourses = availableCourses.filter((course) =>
      course.skills.some((skill) =>
        requiredKeys.has(skill.trim().toLowerCase()),
      ),
    )

    return {
      role,
      coveredSkills,
      missingSkills,
      coveragePercent,
      matchingCourses,
    }
  })
}

export function findTopUncoveredSkillDemand(
  evaluatedRoles: ProviderEvaluatedRole[],
): { skill: string; roleCount: number } | null {
  const counts = new Map<string, { skill: string; count: number }>()

  for (const entry of evaluatedRoles) {
    for (const skill of entry.missingSkills) {
      const key = skill.trim().toLowerCase()
      const existing = counts.get(key)
      if (existing) {
        existing.count += 1
      } else {
        counts.set(key, { skill, count: 1 })
      }
    }
  }

  let best: { skill: string; roleCount: number } | null = null
  for (const item of counts.values()) {
    if (!best || item.count > best.roleCount) {
      best = { skill: item.skill, roleCount: item.count }
    }
  }
  return best
}
