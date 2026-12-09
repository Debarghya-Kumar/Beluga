import { addDaysToDateKey } from '@/lib/calendar'
import { CATALOG_CAREER_ROLES } from '@/features/student/roles/student-roles-data'
import { ROUTES } from '@/routes/paths'
import type { CareerRole } from '@/types/common'
import type {
  AlternativeCourseOffer,
  StudentCertificate,
  StudentCoupon,
  StudentEnrollment,
  StudentProject,
  StudentResume,
} from '@/types/student'

export type UpcomingEventKind = 'Exam' | 'Quiz' | 'Assessment' | 'Deadline'

export interface StudentUpcomingItem {
  id: string
  title: string
  courseOrContext: string
  dateKey: string // YYYY-MM-DD
  timeLabel: string
  kind: UpcomingEventKind
  route?: string
  completed?: boolean
}

export interface StudyConsistencyPoint {
  date: string
  label: string
  minutes: number
  lessonsCompleted: number
}

export const INITIAL_STUDY_CONSISTENCY: StudyConsistencyPoint[] = [
  { date: '2026-11-19', label: 'Nov 19', minutes: 35, lessonsCompleted: 1 },
  { date: '2026-11-20', label: 'Nov 20', minutes: 50, lessonsCompleted: 2 },
  { date: '2026-11-21', label: 'Nov 21', minutes: 40, lessonsCompleted: 1 },
  { date: '2026-11-22', label: 'Nov 22', minutes: 65, lessonsCompleted: 2 },
  { date: '2026-11-23', label: 'Nov 23', minutes: 30, lessonsCompleted: 1 },
  { date: '2026-11-24', label: 'Nov 24', minutes: 55, lessonsCompleted: 2 },
  { date: '2026-11-25', label: 'Nov 25', minutes: 70, lessonsCompleted: 3 },
  { date: '2026-11-26', label: 'Nov 26', minutes: 45, lessonsCompleted: 2 },
  { date: '2026-11-27', label: 'Nov 27', minutes: 60, lessonsCompleted: 2 },
  { date: '2026-11-28', label: 'Nov 28', minutes: 75, lessonsCompleted: 3 },
  { date: '2026-11-29', label: 'Nov 29', minutes: 50, lessonsCompleted: 2 },
  { date: '2026-11-30', label: 'Nov 30', minutes: 80, lessonsCompleted: 3 },
  { date: '2026-12-01', label: 'Dec 1', minutes: 65, lessonsCompleted: 2 },
  { date: '2026-12-02', label: 'Dec 2', minutes: 90, lessonsCompleted: 4 },
]

export const INITIAL_COVERED_SKILLS = [
  'Java',
  'Spring Boot',
  'PostgreSQL',
  'REST APIs',
  'Git',
  'Docker',
  'TypeScript',
  'React',
  'Tailwind CSS',
  'SQL',
  'Linux',
  'Unit Testing',
]

export const AVAILABLE_CAREER_ROLES: CareerRole[] = CATALOG_CAREER_ROLES

export const INITIAL_SELECTED_ROLE_IDS = ['role-backend', 'role-fullstack']

export const INITIAL_ENROLLMENTS: StudentEnrollment[] = [
  {
    id: 'enr-1',
    courseId: 'course-spring-micro',
    courseName: 'Spring Boot Microservices & System Design',
    providerName: 'CraftCode Labs',
    status: 'COMPLETED',
    progressPercent: 100,
    lastWatchedVideoId: 'vid-42',
    lastWatchedVideoTitle: 'Module 18: OpenTelemetry & SLA Budgets',
    certificateId: 'cert-1',
    certificateUrl: 'https://skilltrack.local/certificates/spring-boot-micro.pdf',
    kickReason: null,
    rejoinRequested: false,
    providerUntrusted: false,
    trustAlertMessage: null,
    remedyEligible: false,
    remedyClaimedCourseName: null,
  },
  {
    id: 'enr-5',
    courseId: 'course-k8s-prod',
    courseName: 'Kubernetes & Cloud-Native Microservices',
    providerName: 'Apex Cloud Academy',
    status: 'IN_PROGRESS',
    progressPercent: 84,
    lastWatchedVideoId: 'vid-k8s-4',
    lastWatchedVideoTitle: 'Module 4: Canary Releases & Circuit Breakers on EKS',
    certificateId: null,
    certificateUrl: null,
    kickReason: null,
    rejoinRequested: false,
    providerUntrusted: false,
    trustAlertMessage: null,
    remedyEligible: false,
    remedyClaimedCourseName: null,
  },
  {
    id: 'enr-2',
    courseId: 'course-react-arch',
    courseName: 'Production React & TypeScript Architecture',
    providerName: 'CraftCode Labs',
    status: 'IN_PROGRESS',
    progressPercent: 64,
    lastWatchedVideoId: 'vid-09',
    lastWatchedVideoTitle: 'Lesson 9: Data Tables & Server Pagination',
    certificateId: null,
    certificateUrl: null,
    kickReason: null,
    rejoinRequested: false,
    providerUntrusted: false,
    trustAlertMessage: null,
    remedyEligible: false,
    remedyClaimedCourseName: null,
  },
  {
    id: 'enr-3',
    courseId: 'course-docker-untrusted',
    courseName: 'Container Orchestration Bootcamp',
    providerName: 'NovaTech Institute',
    status: 'IN_PROGRESS',
    progressPercent: 40,
    lastWatchedVideoId: 'vid-05',
    lastWatchedVideoTitle: 'Lesson 5: Multi-Stage Container Builds',
    certificateId: null,
    certificateUrl: null,
    kickReason: null,
    rejoinRequested: false,
    providerUntrusted: true,
    trustAlertMessage:
      'NovaTech Institute is no longer a trusted provider on Skill-Track. Claim a free replacement course and receive a 95% off certification coupon.',
    remedyEligible: true,
    remedyClaimedCourseName: null,
  },
  {
    id: 'enr-4',
    courseId: 'course-k8s-sec',
    courseName: 'Container Hardening & Kubernetes Security',
    providerName: 'SecOps Guild',
    status: 'KICKED',
    progressPercent: 52,
    lastWatchedVideoId: 'vid-07',
    lastWatchedVideoTitle: 'Lesson 7: RBAC Least Privilege & Key Rotation',
    certificateId: null,
    certificateUrl: null,
    kickReason:
      'Missed three consecutive live lab checkpoints without prior notice.',
    rejoinRequested: false,
    providerUntrusted: false,
    trustAlertMessage: null,
    remedyEligible: false,
    remedyClaimedCourseName: null,
  },
]

export const ALTERNATIVE_COURSE_OFFERS: AlternativeCourseOffer[] = [
  {
    id: 'course-cloud-foundations',
    courseName: 'National Cloud & Linux Foundations',
    providerName: 'National Skill Cloud Institute',
    matchedSkills: ['Docker', 'Linux', 'CI/CD'],
    durationDays: 25,
  },
  {
    id: 'course-linux-sre',
    courseName: 'Linux Diagnostics & Cloud Observability',
    providerName: 'Apex Cloud Academy',
    matchedSkills: ['Linux', 'Docker', 'Observability'],
    durationDays: 21,
  },
]

export const INITIAL_CERTIFICATES: StudentCertificate[] = [
  {
    id: 'cert-1',
    title: 'Spring Boot Microservices & System Design Certified',
    issuer: 'CraftCode Labs',
    source: 'COURSE',
    issuedAt: '2026-10-14',
    credentialUrl: 'https://skilltrack.local/certificates/spring-boot-micro.pdf',
    courseId: 'course-spring-micro',
  },
  {
    id: 'cert-2',
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    source: 'EXTERNAL',
    issuedAt: '2026-08-03',
    credentialUrl: 'https://aws.amazon.com/verification',
  },
]

export const INITIAL_COUPONS: StudentCoupon[] = []

export const INITIAL_PROJECTS: StudentProject[] = [
  {
    id: 'proj-1',
    title: 'Skill-Track Frontend Migration',
    description:
      'React 19 + TypeScript + Tailwind v4 role workspace built with shadcn/ui.',
    repoUrl: 'https://github.com/ShadowAmitendu/skill-track',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'proj-2',
    title: 'Order Ledger REST Service',
    description:
      'Spring Boot API with PostgreSQL migrations, pagination, and JWT auth.',
    repoUrl: 'https://github.com/ShadowAmitendu/order-ledger',
    skills: ['Java', 'Spring Boot', 'PostgreSQL'],
  },
]

export const INITIAL_RESUMES: StudentResume[] = [
  {
    id: 'res-1',
    label: 'Backend Java & Spring Resume',
    fileName: 'amitendu-backend-2026.pdf',
    targetRole: 'Backend Developer',
    uploadedAt: '2026-11-20',
    isPrimary: true,
  },
  {
    id: 'res-2',
    label: 'Fullstack React + Spring Resume',
    fileName: 'amitendu-fullstack-2026.pdf',
    targetRole: 'Fullstack Engineer',
    uploadedAt: '2026-11-28',
    isPrimary: false,
  },
]

export function buildInitialUpcomingItems(
  referenceDate: Date = new Date(),
): StudentUpcomingItem[] {
  return [
    {
      id: 'up-exam-react-mod9',
      title: 'Production React & TypeScript Module 9 Exam',
      courseOrContext: 'Production React & TypeScript Architecture',
      dateKey: addDaysToDateKey(referenceDate, 2),
      timeLabel: '07:00 PM',
      kind: 'Exam',
      route: `${ROUTES.student.dashboard}?tab=enrolled`,
    },
    {
      id: 'up-quiz-spring-rev',
      title: 'Spring Boot Microservices Capstone Quiz',
      courseOrContext: 'Spring Boot Microservices & System Design',
      dateKey: addDaysToDateKey(referenceDate, 4),
      timeLabel: '06:30 PM',
      kind: 'Quiz',
      route: `${ROUTES.student.dashboard}?tab=enrolled`,
    },
    {
      id: 'up-assess-k8s-mock',
      title: 'Cloud-Native Microservices Mock Assessment',
      courseOrContext: 'Recommended Track Exam Prep',
      dateKey: addDaysToDateKey(referenceDate, 6),
      timeLabel: '11:00 AM',
      kind: 'Assessment',
      route: `${ROUTES.student.courses}?tab=recommended`,
    },
    {
      id: 'up-deadline-ats',
      title: 'Backend & Fullstack ATS Readiness Review',
      courseOrContext: 'Helper AI Resume Target Check',
      dateKey: addDaysToDateKey(referenceDate, 9),
      timeLabel: '08:00 PM',
      kind: 'Deadline',
      route: `${ROUTES.student.helperAi}?tab=ats-score`,
    },
  ]
}

export function formatStudyDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}
