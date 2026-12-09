import type { CareerRole } from '@/types/common'

export type RoleCategory =
  | 'Engineering'
  | 'Cloud & DevOps'
  | 'Data & AI'
  | 'Security & Quality'

export interface CatalogCareerRole extends CareerRole {
  category: RoleCategory
}

export type PayRangeFilter = 'all' | 'up-to-12' | '13-to-18' | '19-plus'
export type ExperienceFilter = 'all' | 'entry' | 'mid' | 'senior'

export const ROLE_CATEGORIES: readonly RoleCategory[] = [
  'Engineering',
  'Cloud & DevOps',
  'Data & AI',
  'Security & Quality',
]

export const PAY_LABELS: Record<PayRangeFilter, string> = {
  all: 'All pay ranges',
  'up-to-12': 'Up to 12 LPA',
  '13-to-18': '13 to 18 LPA',
  '19-plus': '19+ LPA',
}

export const EXPERIENCE_LABELS: Record<ExperienceFilter, string> = {
  all: 'All experience',
  entry: '0 to 1 yr',
  mid: '2 to 3 yrs',
  senior: '4+ yrs',
}

export function matchesPayRange(payLpa: number, range: PayRangeFilter): boolean {
  if (range === 'up-to-12') return payLpa <= 12
  if (range === '13-to-18') return payLpa >= 13 && payLpa <= 18
  if (range === '19-plus') return payLpa >= 19
  return true
}

export function matchesExperienceRange(
  experienceYears: number,
  range: ExperienceFilter,
): boolean {
  if (range === 'entry') return experienceYears <= 1
  if (range === 'mid') return experienceYears >= 2 && experienceYears <= 3
  if (range === 'senior') return experienceYears >= 4
  return true
}

export function formatRoleExperience(experienceYears: number): string {
  return experienceYears === 0 ? 'Entry (0 yrs)' : `${experienceYears}+ yrs`
}

export const CATALOG_CAREER_ROLES: CatalogCareerRole[] = [
  {
    id: 'role-backend',
    title: 'Backend Developer',
    category: 'Engineering',
    requiredSkills: [
      'Java',
      'Spring Boot',
      'PostgreSQL',
      'REST APIs',
      'Docker',
      'Git',
      'Microservices',
    ],
    payLpa: 12,
    experienceYears: 2,
  },
  {
    id: 'role-fullstack',
    title: 'Fullstack Engineer',
    category: 'Engineering',
    requiredSkills: [
      'TypeScript',
      'React',
      'Tailwind CSS',
      'Java',
      'Spring Boot',
      'PostgreSQL',
      'REST APIs',
      'CI/CD',
    ],
    payLpa: 15,
    experienceYears: 3,
  },
  {
    id: 'role-cloud',
    title: 'Cloud & DevOps Engineer',
    category: 'Cloud & DevOps',
    requiredSkills: [
      'Docker',
      'Kubernetes',
      'Linux',
      'AWS',
      'CI/CD',
      'Terraform',
      'Git',
    ],
    payLpa: 18,
    experienceYears: 3,
  },
  {
    id: 'role-frontend',
    title: 'Frontend Engineer',
    category: 'Engineering',
    requiredSkills: [
      'TypeScript',
      'React',
      'Tailwind CSS',
      'HTML & CSS',
      'Accessibility',
      'Unit Testing',
    ],
    payLpa: 11,
    experienceYears: 1,
  },
  {
    id: 'role-junior-java',
    title: 'Associate Java Engineer',
    category: 'Engineering',
    requiredSkills: ['Java', 'SQL', 'Git', 'REST APIs', 'Unit Testing'],
    payLpa: 8,
    experienceYears: 0,
  },
  {
    id: 'role-sre',
    title: 'Site Reliability Engineer',
    category: 'Cloud & DevOps',
    requiredSkills: [
      'Linux',
      'Docker',
      'Kubernetes',
      'Terraform',
      'Observability',
      'CI/CD',
      'Python',
    ],
    payLpa: 20,
    experienceYears: 4,
  },
  {
    id: 'role-data-eng',
    title: 'Data Platform Engineer',
    category: 'Data & AI',
    requiredSkills: [
      'Python',
      'SQL',
      'PostgreSQL',
      'Apache Kafka',
      'Docker',
      'AWS',
    ],
    payLpa: 16,
    experienceYears: 2,
  },
  {
    id: 'role-ai-eng',
    title: 'Applied AI Engineer',
    category: 'Data & AI',
    requiredSkills: [
      'Python',
      'TypeScript',
      'REST APIs',
      'Vector Databases',
      'LLM Evaluation',
      'Docker',
    ],
    payLpa: 22,
    experienceYears: 3,
  },
  {
    id: 'role-sec-eng',
    title: 'Application Security Engineer',
    category: 'Security & Quality',
    requiredSkills: [
      'OAuth2 & JWT',
      'Linux',
      'Docker',
      'REST APIs',
      'Threat Modeling',
      'CI/CD',
    ],
    payLpa: 19,
    experienceYears: 4,
  },
  {
    id: 'role-qa-sdet',
    title: 'QA Automation Engineer (SDET)',
    category: 'Security & Quality',
    requiredSkills: [
      'TypeScript',
      'Unit Testing',
      'Playwright',
      'REST APIs',
      'CI/CD',
      'Git',
    ],
    payLpa: 10,
    experienceYears: 1,
  },
]
