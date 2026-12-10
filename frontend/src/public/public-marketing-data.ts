import type { Hero7Props } from '@/components/hero7'
import {
  CATALOG_COURSES,
  CATALOG_PROVIDERS,
} from '@/features/student/courses/student-courses-data'
import { CATALOG_CAREER_ROLES } from '@/features/student/roles/student-roles-data'
import { ROUTES } from '@/routes/paths'

export interface PublicNavLink {
  label: string
  to: string
}

export const PUBLIC_NAV_LINKS: ReadonlyArray<PublicNavLink> = [
  { label: 'Home', to: ROUTES.public.home },
  { label: 'Features', to: ROUTES.public.features },
  { label: 'Courses & Roles', to: ROUTES.public.courses },
  { label: 'Reviews', to: ROUTES.public.reviews },
  { label: 'About', to: ROUTES.public.about },
]

export const PUBLIC_PAGE_TITLES: Record<string, string> = {
  [ROUTES.public.home]:
    'Beluga — Trainee Outcome Tracking & Career Progression',
  [ROUTES.public.features]: 'Features | Beluga',
  [ROUTES.public.courses]: 'Courses & Career Roles | Beluga',
  [ROUTES.public.reviews]: 'Outcomes & Reviews | Beluga',
  [ROUTES.public.about]: 'About & FAQ | Beluga',
}

export const PUBLIC_HERO_PROPS: Hero7Props = {
  heading: 'Track trainee outcomes and accelerate real IT careers.',
  description:
    'Beluga bridges training and long-term employment—combining AI resume skill-gap analysis, verified course providers, and automated quarterly outcome follow-ups.',
  buttons: {
    primary: {
      text: 'Get Started Free',
      url: ROUTES.public.register,
    },
  },
  reviews: {
    count: 240,
    rating: 4.9,
    avatars: [
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp',
        alt: 'Amitendu Roy',
        fallback: 'AR',
      },
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar2.webp',
        alt: 'Riya Kulkarni',
        fallback: 'RK',
      },
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar3.webp',
        alt: 'Arvind Narayan',
        fallback: 'AN',
      },
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar4.webp',
        alt: 'Sneha Iyer',
        fallback: 'SI',
      },
      {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar5.webp',
        alt: 'Vikramjit Bose',
        fallback: 'VB',
      },
    ],
  },
}

export interface PublicMetric {
  label: string
  value: string
  detail: string
}

export const PUBLIC_IMPACT_METRICS: ReadonlyArray<PublicMetric> = [
  {
    label: 'Verified Courses',
    value: `${CATALOG_COURSES.length}+`,
    detail: 'Structured technical tracks across cloud, backend, AI, and security',
  },
  {
    label: 'Partner Institutes',
    value: `${CATALOG_PROVIDERS.length}`,
    detail: 'Accredited private academies and public polytechnics',
  },
  {
    label: 'Target IT Roles',
    value: `${CATALOG_CAREER_ROLES.length}`,
    detail: 'Industry-benchmarked skill matrices with compensation guides',
  },
  {
    label: 'Follow-Up Cadence',
    value: '90 Days',
    detail: 'Consent-first quarterly check-ins tracking real career growth',
  },
]

export interface PublicPillar {
  id: string
  badge: string
  title: string
  description: string
  highlights: string[]
}

export const PUBLIC_CORE_PILLARS: ReadonlyArray<PublicPillar> = [
  {
    id: 'ai-skill-gap',
    badge: 'Helper AI',
    title: 'Resume ATS & Skill Gap Intelligence',
    description:
      'Parse resumes into verified skill tokens, benchmark readiness against target IT roles, and close missing skills with tailored course recommendations.',
    highlights: [
      'ATS keyword scoring against live role requirements',
      'Missing skill gap detection across 4 engineering tracks',
      'Role-fit recommendations matched to completed coursework',
    ],
  },
  {
    id: 'outcome-tracking',
    badge: 'Core Service',
    title: 'Post-Completion Career & Outcome Tracking',
    description:
      'Go beyond attendance certificates. Measure verified skills earned, project portfolios, employment transitions, and salary growth over time.',
    highlights: [
      'Automated 3-month quarterly follow-up reminders',
      'Employment status & progression insights across cohorts',
      'Opt-in GDPR-conscious consent and data removal controls',
    ],
  },
  {
    id: 'provider-alignment',
    badge: 'Course Providers',
    title: 'Market-Aligned Curriculum & Provider Trust',
    description:
      'Verified academies and polytechnics publish structured syllabi, receive AI-driven market demand insights, and maintain transparent learner ratings.',
    highlights: [
      'Admin-verified onboarding for private and public institutes',
      'Syllabus improvement suggestions aligned with hiring demand',
      'Learner protection with replacement pathways if trust lapses',
    ],
  },
]

export interface PublicRoleOverview {
  id: 'trainees' | 'providers' | 'institutions'
  eyebrow: string
  title: string
  summary: string
  bullets: string[]
  ctaLabel: string
  ctaTo: string
}

export const PUBLIC_ROLE_OVERVIEWS: ReadonlyArray<PublicRoleOverview> = [
  {
    id: 'trainees',
    eyebrow: 'For Trainees & Learners',
    title: 'Turn completed courses into measurable job readiness',
    summary:
      'Build a verified skill profile, evaluate your resume against target roles, and discover exactly which course closes your next hiring gap.',
    bullets: [
      'Track earned skills, certificates, and GitHub portfolio projects',
      'Run ATS checks and role skill-gap reports anytime',
      'Full control over quarterly email follow-ups and privacy consent',
    ],
    ctaLabel: 'Create Trainee Account',
    ctaTo: `${ROUTES.public.register}?role=student`,
  },
  {
    id: 'providers',
    eyebrow: 'For Course Providers',
    title: 'Align every syllabus with real hiring demand',
    summary:
      'Apply as a verified training provider, organize video and PDF modules, coordinate trainers, and refine curricula using AI market insights.',
    bullets: [
      'Publish skill-tagged courses mapped to industry roles',
      'Monitor cohort completion, ratings, and placement outcomes',
      'Receive AI syllabus recommendations for emerging IT skills',
    ],
    ctaLabel: 'Apply as Course Provider',
    ctaTo: `${ROUTES.public.register}?role=provider`,
  },
  {
    id: 'institutions',
    eyebrow: 'For Governance & Oversight',
    title: 'Transparent outcomes with strict privacy guardrails',
    summary:
      'Accreditation teams and public skill initiatives track placement ratios, provider quality, and consent compliance without sacrificing learner trust.',
    bullets: [
      'Review and verify incoming course provider applications',
      'Audit follow-up response rates and regional skill coverage',
      'Automated orphan cleanup for non-consenting records',
    ],
    ctaLabel: 'Learn About Our Standards',
    ctaTo: ROUTES.public.about,
  },
]

export interface PublicTestimonial {
  id: string
  authorName: string
  authorRole: 'Trainee' | 'Course Provider'
  organizationOrRole: string
  rating: number
  quote: string
  highlight: string
  avatarFallback: string
}

export const PUBLIC_TESTIMONIALS: ReadonlyArray<PublicTestimonial> = [
  {
    id: 'rev-1',
    authorName: 'Amitendu Roy',
    authorRole: 'Trainee',
    organizationOrRole: 'Junior Backend Engineer · Vertex FinTech Systems',
    rating: 5,
    quote:
      'Having the resume skill-gap check paired directly with course suggestions and ATS matching made it effortless to pick what to study next before interviews.',
    highlight: 'Helper AI & ATS Score',
    avatarFallback: 'AR',
  },
  {
    id: 'rev-2',
    authorName: 'Apex Cloud Academy',
    authorRole: 'Course Provider',
    organizationOrRole: 'Verified Private Academy · Bengaluru',
    rating: 5,
    quote:
      'Structuring video modules alongside PDF study guides and tracking skill tags keeps our cloud engineering curriculum aligned with what teams actually hire for.',
    highlight: 'Provider Curriculum Tools',
    avatarFallback: 'AC',
  },
  {
    id: 'rev-3',
    authorName: 'Riya Kulkarni',
    authorRole: 'Trainee',
    organizationOrRole: 'Cloud & DevOps Track Graduate',
    rating: 5,
    quote:
      'The quarterly career follow-ups and clear role skill matrices helped me transition from foundational Linux labs into production Kubernetes deployments.',
    highlight: 'Outcome Progression',
    avatarFallback: 'RK',
  },
  {
    id: 'rev-4',
    authorName: 'CraftCode Labs',
    authorRole: 'Course Provider',
    organizationOrRole: 'Verified Private Academy · Pune',
    rating: 5,
    quote:
      'Cohort analytics and transparent learner reviews give our trainers immediate feedback on which labs translate best into backend engineering placements.',
    highlight: 'Cohort Outcomes',
    avatarFallback: 'CL',
  },
  {
    id: 'rev-5',
    authorName: 'Sneha Iyer',
    authorRole: 'Trainee',
    organizationOrRole: 'Fullstack Engineering Track',
    rating: 5,
    quote:
      'Knowing that providers are vetted and that learners are protected with replacement pathways makes choosing an upskilling program completely stress-free.',
    highlight: 'Verified Provider Trust',
    avatarFallback: 'SI',
  },
  {
    id: 'rev-6',
    authorName: 'National Skill Cloud Institute',
    authorRole: 'Course Provider',
    organizationOrRole: 'Government Institute · New Delhi',
    rating: 5,
    quote:
      'Beluga gives public training cohorts a unified way to measure post-course employment and verify real skill acquisition at national scale.',
    highlight: 'Public Sector Impact',
    avatarFallback: 'NS',
  },
]

export interface PublicFaqItem {
  id: string
  question: string
  answer: string
}

export const PUBLIC_FAQS: ReadonlyArray<PublicFaqItem> = [
  {
    id: 'faq-free',
    question: 'Do I need an account to browse public courses and career roles?',
    answer:
      'No. All public landing, feature overview, course catalog, career role benchmark, and review pages are open to browse without logging in. You only need an account when you want to enroll in courses, run personal AI resume checks, or publish courses as a provider.',
  },
  {
    id: 'faq-roles',
    question: 'How do Trainee and Course Provider accounts differ?',
    answer:
      'Trainees can sign up immediately to enroll in courses, track earned skills and certificates, and run Helper AI ATS skill-gap analyses. Course Providers submit an organization profile and verification details for admin approval before publishing courses.',
  },
  {
    id: 'faq-followup',
    question: 'How does quarterly employment follow-up respect privacy?',
    answer:
      'Trainees control their own consent settings. Beluga sends quarterly follow-ups only to consented learners, and users can opt out of follow-up emails or request removal of employment records at any time.',
  },
  {
    id: 'faq-ai',
    question: 'What does Beluga Helper AI analyze?',
    answer:
      'Helper AI parses uploaded resumes into skill tokens, compares them against target IT roles (such as Backend Developer, Fullstack Engineer, Cloud & DevOps, or Applied AI Engineer), highlights missing skills, and recommends matching courses.',
  },
]

export const PUBLIC_FEATURED_COURSES = CATALOG_COURSES.slice(0, 6)
export const PUBLIC_ALL_COURSES = CATALOG_COURSES
export const PUBLIC_ALL_PROVIDERS = CATALOG_PROVIDERS
export const PUBLIC_ALL_ROLES = CATALOG_CAREER_ROLES
