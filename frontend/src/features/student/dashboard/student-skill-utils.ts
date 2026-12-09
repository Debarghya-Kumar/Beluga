import type { CareerRole } from '@/types/common'

export interface RoleSkillStat {
  role: CareerRole
  complied: string[]
  left: string[]
  percent: number
}

export interface OverallSkillStats {
  totalUnique: number
  coveredUnique: number
  scorePercent: number
  perRole: RoleSkillStat[]
}

export function computeSkillStats(
  selectedRoles: CareerRole[],
  coveredSkills: string[],
): OverallSkillStats {
  const coveredSet = new Set(coveredSkills.map((s) => s.toLowerCase()))
  const allRoleSkills = new Map<string, string>()

  const perRole: RoleSkillStat[] = selectedRoles.map((role) => {
    const complied: string[] = []
    const left: string[] = []

    for (const skill of role.requiredSkills) {
      const key = skill.toLowerCase()
      if (!allRoleSkills.has(key)) {
        allRoleSkills.set(key, skill)
      }
      if (coveredSet.has(key)) {
        complied.push(skill)
      } else {
        left.push(skill)
      }
    }

    const total = role.requiredSkills.length
    const percent = total > 0 ? Math.round((complied.length / total) * 100) : 0

    return { role, complied, left, percent }
  })

  let coveredUnique = 0
  for (const key of allRoleSkills.keys()) {
    if (coveredSet.has(key)) {
      coveredUnique += 1
    }
  }

  const totalUnique = allRoleSkills.size
  const scorePercent =
    totalUnique > 0 ? Math.round((coveredUnique / totalUnique) * 100) : 0

  return {
    totalUnique,
    coveredUnique,
    scorePercent,
    perRole,
  }
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}
