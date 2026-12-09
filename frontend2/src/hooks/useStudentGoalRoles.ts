import { useState } from 'react'

import {
  AVAILABLE_CAREER_ROLES,
  INITIAL_SELECTED_ROLE_IDS,
} from '@/features/student/dashboard/student-dashboard-data'

const GOAL_ROLES_STORAGE_KEY = 'skilltrack-student-roles'
const VALID_ROLE_IDS = new Set(AVAILABLE_CAREER_ROLES.map((role) => role.id))

function readStoredGoalRoleIds(): string[] {
  try {
    const raw = localStorage.getItem(GOAL_ROLES_STORAGE_KEY)
    if (!raw) return INITIAL_SELECTED_ROLE_IDS
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(
        (item): item is string =>
          typeof item === 'string' && VALID_ROLE_IDS.has(item),
      )
      return valid
    }
  } catch {
    // Ignore storage access or malformed JSON errors
  }
  return INITIAL_SELECTED_ROLE_IDS
}

function writeStoredGoalRoleIds(roleIds: string[]) {
  try {
    localStorage.setItem(GOAL_ROLES_STORAGE_KEY, JSON.stringify(roleIds))
  } catch {
    // Ignore storage access errors
  }
}

export function useStudentGoalRoles() {
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(
    readStoredGoalRoleIds,
  )

  const addGoalRole = (roleId: string) => {
    setSelectedRoleIds((prev) => {
      if (prev.includes(roleId) || !VALID_ROLE_IDS.has(roleId)) return prev
      const next = [...prev, roleId]
      writeStoredGoalRoleIds(next)
      return next
    })
  }

  const removeGoalRole = (roleId: string) => {
    setSelectedRoleIds((prev) => {
      if (!prev.includes(roleId)) return prev
      const next = prev.filter((id) => id !== roleId)
      writeStoredGoalRoleIds(next)
      return next
    })
  }

  return {
    selectedRoleIds,
    addGoalRole,
    removeGoalRole,
  }
}
