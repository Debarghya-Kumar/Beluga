import { addDaysToDateKey, type CalendarEvent } from '@/lib/calendar'
import { ROUTES } from '@/routes/route-registry'

export interface AdminCalendarEvent extends CalendarEvent {
  category: 'Audit' | 'Moderation' | 'Review'
}

export interface AdminTaskItem {
  id: string
  title: string
  detail: string
  dueLabel: string
  priority: 'urgent' | 'normal'
  completed: boolean
  route?: string
}

export function buildAdminCalendarEvents(
  referenceDate: Date = new Date(),
): AdminCalendarEvent[] {
  return [
    {
      id: 'adm-evt-cloudscale',
      dateKey: addDaysToDateKey(referenceDate, 0),
      title: 'Audit CloudScale Academy application',
      timeLabel: 'Due today',
      category: 'Audit',
      route: ROUTES.admin.pendingReview,
    },
    {
      id: 'adm-evt-novatech',
      dateKey: addDaysToDateKey(referenceDate, 0),
      title: 'Verify NovaTech student remedy coupons',
      timeLabel: '05:00 PM',
      category: 'Moderation',
      route: ROUTES.admin.kicked,
    },
    {
      id: 'adm-evt-spac-gov',
      dateKey: addDaysToDateKey(referenceDate, 1),
      title: 'State Polytechnic Govt document review',
      timeLabel: '11:30 AM',
      category: 'Audit',
      route: ROUTES.admin.pendingReview,
    },
    {
      id: 'adm-evt-aistack',
      dateKey: addDaysToDateKey(referenceDate, 3),
      title: 'AIStack Guild phone & domain check',
      timeLabel: '04:00 PM',
      category: 'Review',
      route: ROUTES.admin.pendingReview,
    },
    {
      id: 'adm-evt-providers',
      dateKey: addDaysToDateKey(referenceDate, 5),
      title: 'Monthly active course provider audit',
      timeLabel: '03:00 PM',
      category: 'Review',
      route: ROUTES.admin.courseProviders,
    },
    {
      id: 'adm-evt-students',
      dateKey: addDaysToDateKey(referenceDate, 8),
      title: 'Review kicked student compliance logs',
      timeLabel: '02:00 PM',
      category: 'Moderation',
      route: ROUTES.admin.kicked,
    },
  ]
}

export const INITIAL_ADMIN_TASKS: AdminTaskItem[] = [
  {
    id: 'adm-task-1',
    title: 'Approve or reject CloudScale Academy',
    detail: 'Private institution · Bengaluru · Submitted Dec 1',
    dueLabel: 'Today',
    priority: 'urgent',
    completed: false,
    route: ROUTES.admin.pendingReview,
  },
  {
    id: 'adm-task-2',
    title: 'Verify State Polytechnic govt docs',
    detail: 'Government institute registration review',
    dueLabel: 'Tomorrow',
    priority: 'urgent',
    completed: false,
    route: ROUTES.admin.pendingReview,
  },
  {
    id: 'adm-task-3',
    title: 'Audit kicked NovaTech replacement offers',
    detail: 'Confirm affected students received 95% coupon eligibility',
    dueLabel: 'In 2 days',
    priority: 'normal',
    completed: false,
    route: ROUTES.admin.kicked,
  },
  {
    id: 'adm-task-4',
    title: 'Inspect discontinued course trends',
    detail: 'National Skill Cloud Institute & SecOps Guild catalogs',
    dueLabel: 'In 5 days',
    priority: 'normal',
    completed: false,
    route: ROUTES.admin.courseProviders,
  },
]
