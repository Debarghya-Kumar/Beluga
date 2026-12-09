import {
  CATALOG_COURSES,
  type CatalogCourse,
} from '@/features/student/courses/student-courses-data'
import {
  INITIAL_COVERED_SKILLS,
} from '@/features/student/dashboard/student-dashboard-data'
import {
  computeSkillStats,
  type OverallSkillStats,
} from '@/features/student/dashboard/student-skill-utils'
import {
  CATALOG_CAREER_ROLES,
  type CatalogCareerRole,
} from '@/features/student/roles/student-roles-data'
import type { StudentResume } from '@/types/student'

export interface HelperAiGapItem {
  skill: string
  roleTitles: string[]
  priorityCount: number
}

export interface HelperAiCourseSuggestion {
  course: CatalogCourse
  matchedGapSkills: string[]
  bonusSkills: string[]
  score: number
}

export interface HelperAiAnalysisResult {
  detectedSkills: string[]
  stats: OverallSkillStats
  prioritizedGaps: HelperAiGapItem[]
  suggestedCourses: HelperAiCourseSuggestion[]
  actionSummary: string
}

export const KNOWN_SKILLS_DICTIONARY: ReadonlyArray<string> = (() => {
  const seen = new Map<string, string>()

  const register = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return
    const key = trimmed.toLowerCase()
    if (!seen.has(key)) {
      seen.set(key, trimmed)
    }
  }

  for (const skill of INITIAL_COVERED_SKILLS) register(skill)
  for (const role of CATALOG_CAREER_ROLES) {
    for (const skill of role.requiredSkills) register(skill)
  }
  for (const course of CATALOG_COURSES) {
    for (const skill of course.skills) register(skill)
  }

  for (const extra of [
    'OAuth2 & JWT',
    'OAuth 2.0',
    'CI/CD',
    'HTML & CSS',
    'Prometheus',
    'Grafana',
    'GraphQL',
    'FastAPI',
  ]) {
    register(extra)
  }

  return Array.from(seen.values())
})()

export const SKILL_ALIASES: Record<string, string[]> = {
  'oauth2 & jwt': ['oauth2', 'oauth 2.0', 'jwt'],
  'oauth 2.0': ['oauth2', 'oauth2 & jwt'],
  'html & css': ['html', 'css', 'html5', 'css3'],
  'ci/cd': ['cicd', 'ci cd', 'github actions', 'jenkins'],
  'rest apis': ['rest api', 'restful', 'rest'],
  'unit testing': ['junit', 'vitest', 'jest', 'testing'],
  'apache kafka': ['kafka'],
  observability: ['prometheus', 'grafana', 'opentelemetry', 'monitoring'],
  'vector databases': ['pgvector', 'pinecone', 'qdrant', 'weaviate', 'embeddings'],
  'llm evaluation': ['llm', 'rag', 'evals', 'prompt evaluation'],
}

export function buildSampleResumeText(resume: StudentResume): string {
  if (resume.id === 'res-2') {
    return [
      `${resume.label} (${resume.fileName})`,
      'Contact: amitendu.dev@skilltrack.local | github.com/ShadowAmitendu',
      `Target Role: ${resume.targetRole}`,
      'Education: B.Tech Computer Science (2022 - 2026)',
      'Experience & Projects:',
      '- Built 6 Skill-Track frontend modules with React, TypeScript, and Tailwind CSS.',
      '- Implemented 12 Spring Boot REST APIs backed by PostgreSQL and SQL migrations.',
      '- Containerized services using Docker, maintained Git workflows, and reached 88% Unit Testing coverage.',
      'Core Skills: Java, Spring Boot, PostgreSQL, REST APIs, TypeScript, React, Tailwind CSS, Docker, Git, SQL, Unit Testing',
    ].join('\n')
  }

  return [
    `${resume.label} (${resume.fileName})`,
    'Contact: amitendu.dev@skilltrack.local | github.com/ShadowAmitendu',
    `Target Role: ${resume.targetRole}`,
    'Education: B.Tech Computer Science (2022 - 2026)',
    'Experience & Projects:',
    '- Designed 14 Java & Spring Boot microservices with PostgreSQL persistence and REST APIs serving 99.9% uptime.',
    '- Packaged workloads in Docker containers on Linux and reduced local build time by 35%.',
    '- Automated Unit Testing suites and Git release checks across 4 services.',
    'Core Skills: Java, Spring Boot, PostgreSQL, REST APIs, Docker, Linux, Git, SQL, Unit Testing',
  ].join('\n')
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function containsSkillToken(
  normalizedText: string,
  token: string,
): boolean {
  const escaped = escapeRegExp(token.toLowerCase())
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i')
  return pattern.test(normalizedText)
}

export function extractSkillsFromResumeText(
  rawText: string,
  includeProfileSkills: boolean,
): string[] {
  const detected = new Map<string, string>()

  const addSkill = (label: string) => {
    const key = label.trim().toLowerCase()
    if (!detected.has(key)) {
      detected.set(key, label.trim())
    }
  }

  if (includeProfileSkills) {
    for (const skill of INITIAL_COVERED_SKILLS) {
      addSkill(skill)
    }
  }

  const normalizedText = rawText.trim().toLowerCase()
  if (normalizedText.length > 0) {
    for (const skill of KNOWN_SKILLS_DICTIONARY) {
      const key = skill.toLowerCase()
      const candidates = [key, ...(SKILL_ALIASES[key] ?? [])]
      if (candidates.some((token) => containsSkillToken(normalizedText, token))) {
        addSkill(skill)
      }
    }
  }

  return Array.from(detected.values())
}

export function analyzeResumeForRoles(
  detectedSkills: string[],
  targetRoles: CatalogCareerRole[],
  courses: CatalogCourse[],
  enrolledCourseIds: Set<string>,
): HelperAiAnalysisResult {
  const stats = computeSkillStats(targetRoles, detectedSkills)

  const gapMap = new Map<string, { skill: string; roleTitles: Set<string> }>()
  for (const roleStat of stats.perRole) {
    for (const missingSkill of roleStat.left) {
      const key = missingSkill.trim().toLowerCase()
      const existing = gapMap.get(key)
      if (existing) {
        existing.roleTitles.add(roleStat.role.title)
      } else {
        gapMap.set(key, {
          skill: missingSkill,
          roleTitles: new Set([roleStat.role.title]),
        })
      }
    }
  }

  const prioritizedGaps: HelperAiGapItem[] = Array.from(gapMap.values())
    .map((entry) => ({
      skill: entry.skill,
      roleTitles: Array.from(entry.roleTitles),
      priorityCount: entry.roleTitles.size,
    }))
    .sort(
      (a, b) =>
        b.priorityCount - a.priorityCount || a.skill.localeCompare(b.skill),
    )

  const gapKeyToLabel = new Map<string, string>()
  for (const gap of prioritizedGaps) {
    gapKeyToLabel.set(gap.skill.toLowerCase(), gap.skill)
  }

  const detectedKeySet = new Set(
    detectedSkills.map((skill) => skill.trim().toLowerCase()),
  )

  const suggestedCourses: HelperAiCourseSuggestion[] = courses
    .filter(
      (course) =>
        course.status === 'AVAILABLE' && !enrolledCourseIds.has(course.id),
    )
    .map((course) => {
      const matchedGapSkills: string[] = []
      const bonusSkills: string[] = []

      for (const skill of course.skills) {
        const key = skill.trim().toLowerCase()
        const matchedGap = gapKeyToLabel.get(key)
        if (matchedGap) {
          matchedGapSkills.push(matchedGap)
        } else if (!detectedKeySet.has(key)) {
          bonusSkills.push(skill)
        }
      }

      const priorityWeight = matchedGapSkills.reduce((sum, skillLabel) => {
        const gap = prioritizedGaps.find((g) => g.skill === skillLabel)
        return sum + (gap?.priorityCount ?? 1)
      }, 0)

      const score =
        matchedGapSkills.length * 100 +
        priorityWeight * 25 +
        course.avgRating * 10 -
        course.durationDays * 0.1

      return {
        course,
        matchedGapSkills,
        bonusSkills,
        score,
      }
    })
    .filter((entry) => entry.matchedGapSkills.length > 0)
    .sort((a, b) => b.score - a.score)

  let actionSummary = ''
  if (targetRoles.length === 0) {
    actionSummary =
      'Select at least one target career role to check skill coverage and get course suggestions.'
  } else if (prioritizedGaps.length === 0) {
    actionSummary = `Your skills already satisfy all ${stats.totalUnique} required skills across ${targetRoles.length} selected role(s). Focus on adding live GitHub projects or targeting higher-experience roles.`
  } else {
    const topGap = prioritizedGaps[0]
    const topCourse = suggestedCourses[0]
    if (topCourse) {
      actionSummary = `Prioritize "${topGap.skill}" (needed by ${topGap.priorityCount} ${topGap.priorityCount === 1 ? 'role' : 'roles'}). Next best course: "${topCourse.course.name}" by ${topCourse.course.providerName}, covering ${topCourse.matchedGapSkills.join(', ')}.`
    } else {
      actionSummary = `Identified ${prioritizedGaps.length} uncovered skills (${prioritizedGaps
        .slice(0, 3)
        .map((g) => g.skill)
        .join(', ')}). Browse All Courses or update your resume keywords.`
    }
  }

  return {
    detectedSkills,
    stats,
    prioritizedGaps,
    suggestedCourses,
    actionSummary,
  }
}

export function formatGapReportText(
  result: HelperAiAnalysisResult,
  targetRoles: CatalogCareerRole[],
): string {
  const roleLines = result.stats.perRole.map(
    (item) =>
      `- ${item.role.title}: ${item.percent}% (${item.complied.length}/${item.role.requiredSkills.length}) | Missing: ${item.left.join(', ') || 'None'}`,
  )

  const courseLines = result.suggestedCourses
    .slice(0, 4)
    .map(
      (entry, index) =>
        `${index + 1}. ${entry.course.name} (${entry.course.providerName}) -> fills ${entry.matchedGapSkills.join(', ')}`,
    )

  return [
    `Skill-Track Helper AI Skill-Gap Report`,
    `Overall Readiness: ${result.stats.scorePercent}% (${result.stats.coveredUnique}/${result.stats.totalUnique} unique skills across ${targetRoles.length} role(s))`,
    `Detected Skills (${result.detectedSkills.length}): ${result.detectedSkills.join(', ') || 'None'}`,
    '',
    'Role Breakdown:',
    ...roleLines,
    '',
    'Recommended Next Courses:',
    ...(courseLines.length > 0 ? courseLines : ['No additional courses needed.']),
  ].join('\n')
}
