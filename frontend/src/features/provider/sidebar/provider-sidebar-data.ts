import { addDaysToDateKey, type CalendarEvent } from '@/lib/calendar'
import { ROUTES } from '@/routes/route-registry'

export interface ProviderCalendarEvent extends CalendarEvent {
  category: 'Cohort' | 'Review' | 'Deadline'
}

export interface ProviderNotificationItem {
  id: string
  title: string
  description: string
  timeAgo: string
  priority: 'urgent' | 'important' | 'info'
  unread: boolean
  actionLabel?: string
  route?: string
}

export function buildProviderScheduleEvents(
  referenceDate: Date = new Date(),
): ProviderCalendarEvent[] {
  return [
    {
      id: 'evt-k8s-live',
      dateKey: addDaysToDateKey(referenceDate, 0),
      title: 'Kubernetes Canary Q&A Lab',
      timeLabel: '07:30 PM',
      category: 'Cohort',
      route: `${ROUTES.provider.courses}?course=course-k8s-prod`,
    },
    {
      id: 'evt-cert-audit',
      dateKey: addDaysToDateKey(referenceDate, 0),
      title: 'Review 3 high-progress certificates',
      timeLabel: 'Due today',
      category: 'Review',
      route: `${ROUTES.provider.courses}?course=course-k8s-prod`,
    },
    {
      id: 'evt-tf-workshop',
      dateKey: addDaysToDateKey(referenceDate, 2),
      title: 'Terraform State & Drift Session',
      timeLabel: '06:00 PM',
      category: 'Cohort',
      route: `${ROUTES.provider.courses}?course=course-cicd-tf`,
    },
    {
      id: 'evt-trainer-sync',
      dateKey: addDaysToDateKey(referenceDate, 4),
      title: 'Monthly Faculty Roster Sync',
      timeLabel: '11:00 AM',
      category: 'Review',
      route: ROUTES.provider.trainers,
    },
    {
      id: 'evt-syllabus-freeze',
      dateKey: addDaysToDateKey(referenceDate, 7),
      title: 'Q1 Role Gap Syllabus Freeze',
      timeLabel: '05:00 PM',
      category: 'Deadline',
      route: ROUTES.provider.allRoles,
    },
    {
      id: 'evt-linux-assessment',
      dateKey: addDaysToDateKey(referenceDate, 11),
      title: 'Linux Diagnostics Cohort Checkpoint',
      timeLabel: '08:00 PM',
      category: 'Cohort',
      route: `${ROUTES.provider.courses}?course=course-linux-sre`,
    },
  ]
}

export const INITIAL_PROVIDER_NOTIFICATIONS: ProviderNotificationItem[] = [
  {
    id: 'notif-kicked-appeal',
    title: 'Student Removal Audit',
    description:
      'Arjun Deshmukh removal reason logged on Kubernetes & Cloud-Native Microservices.',
    timeAgo: '18m ago',
    priority: 'urgent',
    unread: true,
    actionLabel: 'Inspect Cohort',
    route: `${ROUTES.provider.courses}?course=course-k8s-prod`,
  },
  {
    id: 'notif-cert-ready',
    title: 'Certificate Review Queue',
    description:
      'Amitendu Roy reached 84% completion and left 5.0 feedback on Kubernetes course.',
    timeAgo: '2h ago',
    priority: 'important',
    unread: true,
    actionLabel: 'Open Course',
    route: `${ROUTES.provider.courses}?course=course-k8s-prod`,
  },
  {
    id: 'notif-trainer-schedule',
    title: 'Faculty Assignment Active',
    description:
      '4 verified trainers assigned across 3 available courses with a 4.7 average rating.',
    timeAgo: 'Yesterday',
    priority: 'info',
    unread: true,
    actionLabel: 'View Trainers',
    route: ROUTES.provider.trainers,
  },
  {
    id: 'notif-role-gap',
    title: 'High-Demand Skill Gap',
    description:
      'Vector Databases and LLM Evaluation appear in 22 LPA AI roles with 0 current course coverage.',
    timeAgo: '2d ago',
    priority: 'important',
    unread: false,
    actionLabel: 'Explore All Roles',
    route: ROUTES.provider.allRoles,
  },
]
