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
} from '@/features/student/student-store'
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

const KNOWN_SKILLS_DICTIONARY: ReadonlyArray<string> = (() => {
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

const SKILL_ALIASES: Record<string, string[]> = {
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
      'Contact: amitendu.dev@beluga.local | github.com/ShadowAmitendu',
      `Target Role: ${resume.targetRole}`,
      'Education: B.Tech Computer Science (2022 - 2026)',
      'Experience & Projects:',
      '- Built 6 Beluga frontend modules with React, TypeScript, and Tailwind CSS.',
      '- Implemented 12 Spring Boot REST APIs backed by PostgreSQL and SQL migrations.',
      '- Containerized services using Docker, maintained Git workflows, and reached 88% Unit Testing coverage.',
      'Core Skills: Java, Spring Boot, PostgreSQL, REST APIs, TypeScript, React, Tailwind CSS, Docker, Git, SQL, Unit Testing',
    ].join('\n')
  }

  return [
    `${resume.label} (${resume.fileName})`,
    'Contact: amitendu.dev@beluga.local | github.com/ShadowAmitendu',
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

function containsSkillToken(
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
    `Beluga Helper AI Skill-Gap Report`,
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

export type AtsRatingLabel = 'Strong match' | 'Fair match' | 'Needs work'
export type AtsCheckStatus = 'pass' | 'warn' | 'fail'

export interface AtsCategoryScore {
  id: 'keywords' | 'structure' | 'impact' | 'formatting'
  label: string
  score: number
  maxScore: number
  summary: string
}

export interface AtsCheckItem {
  id: string
  label: string
  status: AtsCheckStatus
  detail: string
}

export interface AtsAnalysisResult {
  overallScore: number
  ratingLabel: AtsRatingLabel
  wordCount: number
  bulletCount: number
  metricCount: number
  actionVerbCount: number
  targetKeywords: string[]
  matchedKeywords: string[]
  missingKeywords: string[]
  categories: AtsCategoryScore[]
  checks: AtsCheckItem[]
  suggestions: string[]
}

export interface AnalyzeAtsInput {
  resumeText: string
  targetRole: CatalogCareerRole | null
  jobDescription: string
}

const STRONG_ACTION_VERBS: ReadonlyArray<string> = [
  'architected',
  'automated',
  'built',
  'configured',
  'created',
  'deployed',
  'designed',
  'developed',
  'engineered',
  'implemented',
  'improved',
  'integrated',
  'launched',
  'led',
  'maintained',
  'migrated',
  'optimized',
  'reduced',
  'refactored',
  'resolved',
  'shipped',
  'tested',
]

const JD_STOPWORDS = new Set([
  'about',
  'ability',
  'across',
  'along',
  'also',
  'among',
  'and',
  'application',
  'applications',
  'around',
  'available',
  'based',
  'best',
  'better',
  'build',
  'building',
  'candidate',
  'clear',
  'clean',
  'code',
  'collaborate',
  'collaboration',
  'comfortable',
  'company',
  'complex',
  'core',
  'create',
  'creating',
  'current',
  'daily',
  'deliver',
  'design',
  'develop',
  'developing',
  'development',
  'driven',
  'engineer',
  'engineering',
  'ensure',
  'environment',
  'experience',
  'experienced',
  'familiarity',
  'fast',
  'features',
  'focused',
  'follow',
  'from',
  'full',
  'good',
  'great',
  'hands',
  'have',
  'help',
  'high',
  'ideal',
  'implement',
  'including',
  'into',
  'join',
  'knowledge',
  'large',
  'lead',
  'level',
  'like',
  'looking',
  'maintain',
  'make',
  'modern',
  'more',
  'most',
  'must',
  'need',
  'needed',
  'needs',
  'nice',
  'other',
  'over',
  'own',
  'part',
  'plus',
  'position',
  'preferred',
  'problem',
  'problems',
  'product',
  'production',
  'projects',
  'quality',
  'related',
  'reliable',
  'require',
  'required',
  'requirements',
  'responsibilities',
  'role',
  'roles',
  'scale',
  'seek',
  'seeking',
  'services',
  'should',
  'skills',
  'solid',
  'solutions',
  'solve',
  'solving',
  'stack',
  'strong',
  'support',
  'system',
  'systems',
  'target',
  'team',
  'teams',
  'technical',
  'technologies',
  'technology',
  'that',
  'their',
  'them',
  'then',
  'these',
  'they',
  'this',
  'through',
  'time',
  'title',
  'tools',
  'under',
  'understanding',
  'using',
  'very',
  'well',
  'what',
  'when',
  'where',
  'which',
  'while',
  'will',
  'with',
  'within',
  'work',
  'working',
  'world',
  'write',
  'writing',
  'years',
  'your',
])

const MAX_TARGET_KEYWORDS = 16

export function buildSampleJobDescription(role: CatalogCareerRole): string {
  const experienceText =
    role.experienceYears === 0
      ? '0 to 1 years of project or internship experience'
      : `${role.experienceYears}+ years of hands-on engineering experience`

  return [
    `Role: ${role.title} (${role.category})`,
    `Requirements: ${experienceText} with ${role.requiredSkills.join(', ')}.`,
    'Responsibilities: Design, build, test, and maintain reliable software services and user workflows.',
    'Preferred: Measurable delivery metrics, clean Git history, and documented automated tests.',
  ].join('\n')
}

function matchesKeyword(normalizedResumeText: string, keyword: string): boolean {
  const lower = keyword.trim().toLowerCase()
  const candidates = [lower, ...(SKILL_ALIASES[lower] ?? [])]
  return candidates.some((token) =>
    containsSkillToken(normalizedResumeText, token),
  )
}

function extractTargetKeywords(
  targetRole: CatalogCareerRole | null,
  jobDescription: string,
): string[] {
  const keywords = new Map<string, string>()

  const register = (term: string) => {
    const trimmed = term.trim()
    if (!trimmed) return
    const key = trimmed.toLowerCase()
    if (!keywords.has(key)) {
      keywords.set(key, trimmed)
    }
  }

  if (targetRole) {
    for (const skill of targetRole.requiredSkills) {
      register(skill)
    }
  }

  const normalizedJd = jobDescription.trim().toLowerCase()
  if (normalizedJd.length > 0) {
    for (const skill of KNOWN_SKILLS_DICTIONARY) {
      if (matchesKeyword(normalizedJd, skill)) {
        register(skill)
      }
    }

    const customTokens = jobDescription.match(/[A-Za-z][A-Za-z0-9+#/.]{1,24}/g) ?? []
    for (const rawToken of customTokens) {
      if (keywords.size >= MAX_TARGET_KEYWORDS) break
      const cleaned = rawToken.replace(/^[./]+|[./]+$/g, '')
      if (cleaned.length < 3) continue
      const lower = cleaned.toLowerCase()
      if (JD_STOPWORDS.has(lower)) continue

      const alreadyCoveredBySkill = Array.from(keywords.keys()).some(
        (existing) =>
          existing === lower ||
          (SKILL_ALIASES[existing] ?? []).includes(lower) ||
          existing.includes(lower),
      )
      if (!alreadyCoveredBySkill && (cleaned.length >= 4 || cleaned === cleaned.toUpperCase())) {
        register(cleaned)
      }
    }
  }

  return Array.from(keywords.values()).slice(0, MAX_TARGET_KEYWORDS)
}

function countDistinctWords(text: string): number {
  const words = text.trim().match(/\S+/g)
  return words ? words.length : 0
}

function countBulletLines(text: string): number {
  return text
    .split(/\r?\n/)
    .filter((line) => /^\s*(?:[-*\u2022]|\d+\.)\s+\S/.test(line)).length
}

function countQuantifiedMetrics(text: string): number {
  const matches = text.match(
    /(?:\b\d+(?:\.\d+)?%|\$\d+(?:,\d+)*(?:\.\d+)?[kKmMbB]?|\b\d+\+?\s*(?:users|requests|rps|ms|sec|seconds|minutes|hours|days|months|years|projects|modules|apis|endpoints|services|tests|clients|students|times|x)\b|\b(?:increased|reduced|improved|cut|grew|boosted|served|built|implemented|automated)\s+(?:by\s+)?\d+(?:\.\d+)?\b)/gi,
  )
  return matches ? new Set(matches.map((m) => m.toLowerCase())).size : 0
}

function countActionVerbs(normalizedText: string): number {
  return STRONG_ACTION_VERBS.filter((verb) =>
    containsSkillToken(normalizedText, verb),
  ).length
}

function evaluateStructureAndContact(resumeText: string): {
  category: AtsCategoryScore
  checks: AtsCheckItem[]
  tips: string[]
} {
  const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(resumeText)
  const hasPhoneOrLink =
    /(?:\+?\d[\d\s()-]{7,}\d|linkedin\.com\/|github\.com\/|https?:\/\/)/i.test(
      resumeText,
    )
  const hasExperienceHeading =
    /\b(?:experience|projects?|work history|employment|internships?)\b/i.test(
      resumeText,
    )
  const hasSkillsHeading =
    /\b(?:skills|core skills|technologies|tech stack|competencies)\b/i.test(
      resumeText,
    )
  const hasEducationOrSummary =
    /\b(?:education|b\.?tech|b\.?e\.?|bachelor|master|university|college|certifications?|summary|objective)\b/i.test(
      resumeText,
    )

  const score =
    (hasEmail ? 4 : 0) +
    (hasPhoneOrLink ? 4 : 0) +
    (hasExperienceHeading ? 6 : 0) +
    (hasSkillsHeading ? 6 : 0) +
    (hasEducationOrSummary ? 5 : 0)

  const checks: AtsCheckItem[] = [
    {
      id: 'contact',
      label: 'Contact details and links',
      status:
        hasEmail && hasPhoneOrLink
          ? 'pass'
          : hasEmail || hasPhoneOrLink
            ? 'warn'
            : 'fail',
      detail:
        hasEmail && hasPhoneOrLink
          ? 'Detected an email address and phone or portfolio link.'
          : !hasEmail && !hasPhoneOrLink
            ? 'Add a professional email and a phone number or GitHub/LinkedIn link.'
            : !hasEmail
              ? 'Add an email address so recruiters can contact you.'
              : 'Add a phone number or GitHub/LinkedIn profile URL.',
    },
    {
      id: 'sections',
      label: 'Standard ATS section headings',
      status:
        hasExperienceHeading && hasSkillsHeading && hasEducationOrSummary
          ? 'pass'
          : hasExperienceHeading || hasSkillsHeading
            ? 'warn'
            : 'fail',
      detail:
        hasExperienceHeading && hasSkillsHeading && hasEducationOrSummary
          ? 'Experience or Projects, Skills, and Education headings are present.'
          : 'Include standard headings: Experience or Projects, Skills, and Education.',
    },
  ]

  const tips: string[] = []
  if (!hasEmail) tips.push('Add a clear contact email at the top of your resume.')
  if (!hasPhoneOrLink) {
    tips.push('Include a phone number or GitHub/LinkedIn link in the header.')
  }
  if (!hasExperienceHeading || !hasSkillsHeading || !hasEducationOrSummary) {
    tips.push(
      'Use clear ATS headings such as Summary, Experience or Projects, Education, and Core Skills.',
    )
  }

  return {
    category: {
      id: 'structure',
      label: 'Structure & Contact',
      score,
      maxScore: 25,
      summary: `${score}/25 pts from contact details and standard headings.`,
    },
    checks,
    tips,
  }
}

function evaluateImpactAndVerbs(
  resumeText: string,
  normalizedText: string,
): {
  category: AtsCategoryScore
  metricCount: number
  actionVerbCount: number
  checks: AtsCheckItem[]
  tips: string[]
} {
  const metricCount = countQuantifiedMetrics(resumeText)
  const actionVerbCount = countActionVerbs(normalizedText)

  const metricPoints =
    metricCount >= 3 ? 10 : metricCount === 2 ? 7 : metricCount === 1 ? 4 : 0
  const verbPoints =
    actionVerbCount >= 5
      ? 10
      : actionVerbCount >= 3
        ? 7
        : actionVerbCount >= 1
          ? 4
          : 0
  const score = metricPoints + verbPoints

  const checks: AtsCheckItem[] = [
    {
      id: 'metrics',
      label: 'Quantified achievements',
      status: metricCount >= 2 ? 'pass' : metricCount === 1 ? 'warn' : 'fail',
      detail:
        metricCount > 0
          ? `Found ${metricCount} measurable metric${metricCount === 1 ? '' : 's'} (percentages, counts, or scale).`
          : 'No numbers or measurable outcomes detected yet.',
    },
    {
      id: 'verbs',
      label: 'Action verbs',
      status:
        actionVerbCount >= 3
          ? 'pass'
          : actionVerbCount >= 1
            ? 'warn'
            : 'fail',
      detail:
        actionVerbCount > 0
          ? `Found ${actionVerbCount} strong action verb${actionVerbCount === 1 ? '' : 's'} describing ownership.`
          : 'Start bullet points with action verbs such as Built, Designed, or Reduced.',
    },
  ]

  const tips: string[] = []
  if (metricCount < 2) {
    tips.push(
      'Add measurable outcomes (percentages, response times, or counts of APIs, users, or tests).',
    )
  }
  if (actionVerbCount < 3) {
    tips.push(
      'Lead experience bullets with direct action verbs like Built, Designed, Automated, or Optimized.',
    )
  }

  return {
    category: {
      id: 'impact',
      label: 'Impact & Action Verbs',
      score,
      maxScore: 20,
      summary: `${metricCount} metric${metricCount === 1 ? '' : 's'} and ${actionVerbCount} action verb${actionVerbCount === 1 ? '' : 's'} detected.`,
    },
    metricCount,
    actionVerbCount,
    checks,
    tips,
  }
}

function evaluateFormattingAndLength(resumeText: string): {
  category: AtsCategoryScore
  wordCount: number
  bulletCount: number
  check: AtsCheckItem
  tips: string[]
} {
  const wordCount = countDistinctWords(resumeText)
  const bulletCount = countBulletLines(resumeText)

  const lengthPoints =
    wordCount >= 80 && wordCount <= 750
      ? 8
      : wordCount >= 45 && wordCount <= 950
        ? 5
        : wordCount > 0
          ? 2
          : 0
  const bulletPoints =
    bulletCount >= 4
      ? 7
      : bulletCount >= 2
        ? 5
        : bulletCount === 1
          ? 3
          : wordCount > 0
            ? 1
            : 0
  const score = lengthPoints + bulletPoints

  const status: AtsCheckStatus =
    wordCount >= 80 && bulletCount >= 2
      ? 'pass'
      : wordCount >= 35
        ? 'warn'
        : 'fail'

  const tips: string[] = []
  if (wordCount < 80) {
    tips.push(
      'Expand project and experience details to at least 80 words for thorough ATS parsing.',
    )
  } else if (wordCount > 750) {
    tips.push(
      'Trim verbose paragraphs under 750 words so recruiters and ATS parsers scan faster.',
    )
  }
  if (bulletCount < 3) {
    tips.push(
      'Format achievements as concise bullet lines starting with "- " for clean ATS scanning.',
    )
  }

  return {
    category: {
      id: 'formatting',
      label: 'Formatting & Length',
      score,
      maxScore: 15,
      summary: `${wordCount} words across ${bulletCount} bullet line${bulletCount === 1 ? '' : 's'}.`,
    },
    wordCount,
    bulletCount,
    check: {
      id: 'formatting',
      label: 'Readability and bullet formatting',
      status,
      detail: `${wordCount} words and ${bulletCount} structured bullet point${bulletCount === 1 ? '' : 's'}.`,
    },
    tips,
  }
}

export function analyzeResumeAtsScore({
  resumeText,
  targetRole,
  jobDescription,
}: AnalyzeAtsInput): AtsAnalysisResult {
  const trimmedText = resumeText.trim()
  const targetKeywords = extractTargetKeywords(targetRole, jobDescription)

  if (trimmedText.length === 0) {
    return {
      overallScore: 0,
      ratingLabel: 'Needs work',
      wordCount: 0,
      bulletCount: 0,
      metricCount: 0,
      actionVerbCount: 0,
      targetKeywords,
      matchedKeywords: [],
      missingKeywords: targetKeywords,
      categories: [
        {
          id: 'keywords',
          label: 'Keyword Match',
          score: 0,
          maxScore: 40,
          summary: 'Paste or select resume text to compare keywords.',
        },
        {
          id: 'structure',
          label: 'Structure & Contact',
          score: 0,
          maxScore: 25,
          summary: 'Waiting for resume content.',
        },
        {
          id: 'impact',
          label: 'Impact & Action Verbs',
          score: 0,
          maxScore: 20,
          summary: 'Waiting for resume content.',
        },
        {
          id: 'formatting',
          label: 'Formatting & Length',
          score: 0,
          maxScore: 15,
          summary: '0 words detected.',
        },
      ],
      checks: [
        {
          id: 'empty',
          label: 'Resume content',
          status: 'fail',
          detail: 'Select a saved resume, upload a text file, or paste resume text above.',
        },
      ],
      suggestions: [
        'Paste your resume text or choose one of your saved resumes to compute an ATS score.',
      ],
    }
  }

  const normalizedResumeText = trimmedText.toLowerCase()
  const matchedKeywords: string[] = []
  const missingKeywords: string[] = []

  for (const keyword of targetKeywords) {
    if (matchesKeyword(normalizedResumeText, keyword)) {
      matchedKeywords.push(keyword)
    } else {
      missingKeywords.push(keyword)
    }
  }

  let keywordScore = 0
  let keywordSummary = ''
  if (targetKeywords.length > 0) {
    keywordScore = Math.round(
      (matchedKeywords.length / targetKeywords.length) * 40,
    )
    keywordSummary = `Matched ${matchedKeywords.length} of ${targetKeywords.length} target keywords.`
  } else {
    const recognizedCount = KNOWN_SKILLS_DICTIONARY.filter((skill) =>
      matchesKeyword(normalizedResumeText, skill),
    ).length
    keywordScore = Math.min(40, recognizedCount * 5)
    keywordSummary = `Detected ${recognizedCount} industry skill keywords (pick a target role or paste a JD to benchmark exact terms).`
  }

  const keywordCheck: AtsCheckItem = {
    id: 'keywords',
    label: 'Job keyword coverage',
    status:
      targetKeywords.length === 0
        ? 'warn'
        : matchedKeywords.length / targetKeywords.length >= 0.7
          ? 'pass'
          : matchedKeywords.length / targetKeywords.length >= 0.4
            ? 'warn'
            : 'fail',
    detail: keywordSummary,
  }

  const structure = evaluateStructureAndContact(trimmedText)
  const impact = evaluateImpactAndVerbs(trimmedText, normalizedResumeText)
  const formatting = evaluateFormattingAndLength(trimmedText)

  const overallScore = Math.min(
    100,
    Math.max(
      0,
      keywordScore +
        structure.category.score +
        impact.category.score +
        formatting.category.score,
    ),
  )

  const ratingLabel: AtsRatingLabel =
    overallScore >= 80
      ? 'Strong match'
      : overallScore >= 55
        ? 'Fair match'
        : 'Needs work'

  const suggestions: string[] = []
  if (missingKeywords.length > 0) {
    suggestions.push(
      `Include missing keywords naturally in projects or skills: ${missingKeywords.slice(0, 6).join(', ')}.`,
    )
  }
  suggestions.push(...structure.tips, ...impact.tips, ...formatting.tips)

  return {
    overallScore,
    ratingLabel,
    wordCount: formatting.wordCount,
    bulletCount: formatting.bulletCount,
    metricCount: impact.metricCount,
    actionVerbCount: impact.actionVerbCount,
    targetKeywords,
    matchedKeywords,
    missingKeywords,
    categories: [
      {
        id: 'keywords',
        label: 'Keyword Match',
        score: keywordScore,
        maxScore: 40,
        summary: keywordSummary,
      },
      structure.category,
      impact.category,
      formatting.category,
    ],
    checks: [
      keywordCheck,
      ...structure.checks,
      ...impact.checks,
      formatting.check,
    ],
    suggestions: suggestions.slice(0, 5),
  }
}

export function formatAtsReportText(
  result: AtsAnalysisResult,
  targetLabel: string,
): string {
  const categoryLines = result.categories.map(
    (category) =>
      `- ${category.label}: ${category.score}/${category.maxScore} (${category.summary})`,
  )

  const suggestionLines =
    result.suggestions.length > 0
      ? result.suggestions.map((tip, index) => `${index + 1}. ${tip}`)
      : ['No critical ATS formatting or keyword fixes detected.']

  return [
    'Beluga Helper AI ATS Score Report',
    `Target: ${targetLabel}`,
    `ATS Score: ${result.overallScore}/100 (${result.ratingLabel})`,
    `Matched Keywords (${result.matchedKeywords.length}): ${result.matchedKeywords.join(', ') || 'None'}`,
    `Missing Keywords (${result.missingKeywords.length}): ${result.missingKeywords.join(', ') || 'None'}`,
    '',
    'Score Breakdown:',
    ...categoryLines,
    '',
    'Top Fixes:',
    ...suggestionLines,
  ].join('\n')
}
