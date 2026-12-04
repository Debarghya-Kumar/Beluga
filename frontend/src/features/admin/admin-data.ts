import { INITIAL_PROVIDER_COURSES } from '@/features/provider/courses/provider-courses-data'
import { INITIAL_PROVIDER_PROFILE } from '@/features/provider/profile/provider-profile-data'
import {
  loadProviderCourses,
  loadProviderProfile,
} from '@/features/provider/provider-store'
import { CATALOG_COURSES } from '@/features/student/courses/student-courses-data'
import { INITIAL_ENROLLMENTS } from '@/features/student/dashboard/student-dashboard-data'
import { INITIAL_STUDENT_PROFILE } from '@/features/student/profile/student-profile-data'
import {
  loadStudentEnrollments,
  loadStudentProfile,
} from '@/features/student/student-store'
import { parseDateKey } from '@/lib/calendar'
import type {
  AdminProviderCourseItem,
  AdminProviderSnapshot,
  AdminStudentDetail,
  KickedProviderRecord,
  KickedStudentRecord,
  PendingProvider,
  PendingReviewDecisionRecord,
} from '@/types/admin'
import type { Address } from '@/types/common'

export type AdminProviderRecord = AdminProviderSnapshot

export const ADMIN_STORE_UPDATED_EVENT = 'skilltrack:admin-store-updated'

const PENDING_PROVIDERS_STORAGE_KEY = 'skilltrack-admin-pending-providers-v1'
const ADMIN_PROVIDERS_STORAGE_KEY = 'skilltrack-admin-verified-providers-v1'
const PENDING_DECISIONS_STORAGE_KEY = 'skilltrack-admin-pending-decisions-v1'
const KICKED_PROVIDERS_STORAGE_KEY = 'skilltrack-admin-kicked-providers-v1'
const ADMIN_STUDENTS_STORAGE_KEY = 'skilltrack-admin-students-v1'
const KICKED_STUDENTS_STORAGE_KEY = 'skilltrack-admin-kicked-students-v1'

export const INITIAL_PENDING_PROVIDERS: PendingProvider[] = [
  {
    id: 'PRV-PEND-901',
    name: 'CloudScale Academy',
    ownerName: 'Vikramjit Bose',
    providerType: 'PRIVATE',
    primaryPhone: '+91 80 4920 1120',
    secondaryPhone: '+91 98801 44120',
    websiteUrl: 'https://cloudscale.example.edu',
    address: {
      addressLine: '4th Floor, Outer Ring Tech Hub, Marathahalli',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pincode: '560037',
    },
    submittedAt: '2026-12-01',
  },
  {
    id: 'PRV-PEND-902',
    name: 'State Polytechnic of Applied Cloud',
    ownerName: 'Dr. Meenakshi Rao',
    providerType: 'GOVERNMENT',
    primaryPhone: '+91 44 2650 8840',
    secondaryPhone: null,
    websiteUrl: 'https://spac.gov.example.in',
    address: {
      addressLine: 'Government Technical Campus, Guindy Industrial Estate',
      city: 'Chennai',
      district: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600032',
    },
    submittedAt: '2026-11-30',
  },
  {
    id: 'PRV-PEND-903',
    name: 'AIStack Guild',
    ownerName: 'Rohan Kulkarni',
    providerType: 'PRIVATE',
    primaryPhone: '+91 20 6712 4400',
    secondaryPhone: '+91 97650 32110',
    websiteUrl: 'https://aistackguild.example.dev',
    address: {
      addressLine: 'Suite 302, Baner Innovation Park',
      city: 'Pune',
      district: 'Pune',
      state: 'Maharashtra',
      pincode: '411045',
    },
    submittedAt: '2026-11-28',
  },
  {
    id: 'PRV-PEND-904',
    name: 'Bharat National Embedded Institute',
    ownerName: 'Prof. Raghavendra Nair',
    providerType: 'GOVERNMENT',
    primaryPhone: '+91 40 2715 9200',
    secondaryPhone: '+91 40 2715 9201',
    websiteUrl: 'https://bnei.gov.example.in',
    address: {
      addressLine: 'Academic Block C, Uppal Hardware Cluster',
      city: 'Hyderabad',
      district: 'Medchal-Malkajgiri',
      state: 'Telangana',
      pincode: '500039',
    },
    submittedAt: '2026-11-26',
  },
]

export const INITIAL_PENDING_REVIEW_DECISIONS: PendingReviewDecisionRecord[] = [
  {
    provider: {
      id: 'PRV-REJ-812',
      name: 'SkyBridge Bootcamps',
      ownerName: 'Saurabh Kapoor',
      providerType: 'PRIVATE',
      primaryPhone: '+91 124 419 7700',
      secondaryPhone: null,
      websiteUrl: 'https://skybridgebootcamps.example.com',
      address: {
        addressLine: 'Plot 21, Sector 18 Institutional Zone',
        city: 'Gurugram',
        district: 'Gurugram',
        state: 'Haryana',
        pincode: '122015',
      },
      submittedAt: '2026-11-22',
    },
    outcome: 'REJECTED',
    reason:
      'Submitted website domain could not be verified and instructor accreditation documentation was incomplete.',
    reviewedAt: '2026-11-25',
  },
  {
    provider: {
      id: 'PRV-2026-0104',
      name: 'SecOps Guild',
      ownerName: 'Devendra Chauhan',
      providerType: 'PRIVATE',
      primaryPhone: '+91 40 2311 6600',
      secondaryPhone: null,
      websiteUrl: 'https://secopsguild.example.org',
      address: {
        addressLine: 'HITEC City Phase 2, Madhapur',
        city: 'Hyderabad',
        district: 'Rangareddy',
        state: 'Telangana',
        pincode: '500081',
      },
      submittedAt: '2026-07-05',
    },
    outcome: 'APPROVED',
    reason: null,
    reviewedAt: '2026-07-09',
  },
]

export const EXTRA_PROVIDER_COURSES_BY_ID: Record<
  string,
  AdminProviderCourseItem[]
> = {
  'PRV-2026-0102': [
    {
      id: 'course-craft-kafka',
      name: 'Event-Driven Architecture with Apache Kafka',
      description:
        'Build idempotent producers, consumer groups, dead-letter queues, and schema evolution workflows.',
      level: 'Advanced',
      durationDays: 30,
      avgRating: 4.8,
      status: 'AVAILABLE',
      enlistedCount: 8,
      skills: ['Kafka', 'Spring Boot', 'Microservices', 'System Design'],
    },
  ],
  'PRV-2026-0103': [
    {
      id: 'course-nskill-networking',
      name: 'Enterprise Cloud Networking & DNS Automation',
      description:
        'Design transit gateways, private endpoints, DNSSEC routing, and hybrid cloud firewall rules.',
      level: 'Intermediate',
      durationDays: 28,
      avgRating: 4.7,
      status: 'AVAILABLE',
      enlistedCount: 14,
      skills: ['AWS', 'Linux', 'Security', 'System Design'],
    },
    {
      id: 'course-nskill-finops',
      name: 'Cloud FinOps, Quotas & Cost Governance',
      description:
        'Track unit cloud cost, rightsize compute fleets, and establish automated billing anomaly alerts.',
      level: 'Beginner',
      durationDays: 18,
      avgRating: 4.8,
      status: 'AVAILABLE',
      enlistedCount: 11,
      skills: ['AWS', 'Terraform', 'Observability'],
    },
    {
      id: 'course-nskill-legacy-ops',
      name: 'Monolith Lift-and-Shift Server Operations',
      description:
        'Legacy VM migration handbook kept archived for students holding prior completion certificates.',
      level: 'Intermediate',
      durationDays: 20,
      avgRating: 4.3,
      status: 'DISCONTINUED',
      enlistedCount: 6,
      skills: ['Linux', 'Docker'],
    },
  ],
  'PRV-2026-0104': [
    {
      id: 'course-secops-legacy-audit',
      name: 'Perimeter Appliance & Legacy Firewall Hardening',
      description:
        'Discontinued legacy appliance track superseded by Zero-Trust API and container security tracks.',
      level: 'Intermediate',
      durationDays: 22,
      avgRating: 4.4,
      status: 'DISCONTINUED',
      enlistedCount: 5,
      skills: ['Security', 'Linux'],
    },
  ],
}

export function getCoursesForAdminProvider(
  provider: AdminProviderRecord,
): AdminProviderCourseItem[] {
  if (provider.id === INITIAL_PROVIDER_PROFILE.id) {
    return loadProviderCourses().map((course) => ({
      id: course.id,
      name: course.name,
      description: course.description,
      level: course.level,
      durationDays: course.durationDays,
      avgRating: course.avgRating,
      status: course.status,
      enlistedCount: course.students.filter((s) => s.status === 'ENLISTED')
        .length,
      skills: course.skills,
    }))
  }

  const catalogCourses: AdminProviderCourseItem[] = CATALOG_COURSES.filter(
    (course) =>
      course.providerName.toLowerCase() === provider.name.trim().toLowerCase(),
  ).map((course) => ({
    id: course.id,
    name: course.name,
    description: course.description,
    level: course.level,
    durationDays: course.durationDays,
    avgRating: course.avgRating,
    status: course.status,
    enlistedCount: course.enrolledCount,
    skills: course.skills,
  }))

  const extras = EXTRA_PROVIDER_COURSES_BY_ID[provider.id] ?? []
  return [...catalogCourses, ...extras]
}

export function summarizeProviderCourses(courses: AdminProviderCourseItem[]) {
  const runningCoursesCount = courses.filter(
    (c) => c.status === 'AVAILABLE',
  ).length
  const discontinuedCoursesCount = courses.filter(
    (c) => c.status === 'DISCONTINUED',
  ).length
  const rated = courses.filter((c) => c.avgRating > 0)
  const avgRating =
    rated.length > 0
      ? Number(
          (
            rated.reduce((sum, c) => sum + c.avgRating, 0) / rated.length
          ).toFixed(1),
        )
      : 0
  const enlistedStudentsCount = courses.reduce(
    (sum, c) => sum + c.enlistedCount,
    0,
  )
  return {
    runningCoursesCount,
    discontinuedCoursesCount,
    avgRating,
    enlistedStudentsCount,
  }
}

function buildInitialAdminProviderBase(
  profile: Omit<
    AdminProviderRecord,
    | 'runningCoursesCount'
    | 'discontinuedCoursesCount'
    | 'avgRating'
    | 'enlistedStudentsCount'
  >,
): AdminProviderRecord {
  const courses: AdminProviderCourseItem[] =
    profile.id === INITIAL_PROVIDER_PROFILE.id
      ? INITIAL_PROVIDER_COURSES.map((course) => ({
          id: course.id,
          name: course.name,
          description: course.description,
          level: course.level,
          durationDays: course.durationDays,
          avgRating: course.avgRating,
          status: course.status,
          enlistedCount: course.students.filter((s) => s.status === 'ENLISTED')
            .length,
          skills: course.skills,
        }))
      : [
          ...CATALOG_COURSES.filter(
            (course) =>
              course.providerName.toLowerCase() ===
              profile.name.trim().toLowerCase(),
          ).map((course) => ({
            id: course.id,
            name: course.name,
            description: course.description,
            level: course.level,
            durationDays: course.durationDays,
            avgRating: course.avgRating,
            status: course.status,
            enlistedCount: course.enrolledCount,
            skills: course.skills,
          })),
          ...(EXTRA_PROVIDER_COURSES_BY_ID[profile.id] ?? []),
        ]
  return {
    ...profile,
    ...summarizeProviderCourses(courses),
  }
}

function buildAdminProviderBase(
  profile: Omit<
    AdminProviderRecord,
    | 'runningCoursesCount'
    | 'discontinuedCoursesCount'
    | 'avgRating'
    | 'enlistedStudentsCount'
  >,
): AdminProviderRecord {
  return buildInitialAdminProviderBase(profile)
}

export const INITIAL_ADMIN_PROVIDERS: AdminProviderRecord[] = [
  buildAdminProviderBase({
    ...INITIAL_PROVIDER_PROFILE,
    joinedAt: '2026-05-12',
  }),
  buildAdminProviderBase({
    id: 'PRV-2026-0102',
    name: 'CraftCode Labs',
    ownerName: 'Niharika Sen',
    providerType: 'PRIVATE',
    primaryPhone: '+91 20 4011 8200',
    secondaryPhone: null,
    websiteUrl: 'https://craftcodelabs.example.dev',
    address: {
      addressLine: '18 Koregaon Park Annex, Lane 4',
      city: 'Pune',
      district: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
    },
    joinedAt: '2026-06-03',
  }),
  buildAdminProviderBase({
    id: 'PRV-2026-0103',
    name: 'National Skill Cloud Institute',
    ownerName: 'Prof. Sanjay Tiwari',
    providerType: 'GOVERNMENT',
    primaryPhone: '+91 11 2306 7710',
    secondaryPhone: '+91 11 2306 7711',
    websiteUrl: 'https://nskillcloud.gov.example.in',
    address: {
      addressLine: 'Sector 14 Institutional Area, Dwarka',
      city: 'New Delhi',
      district: 'South West Delhi',
      state: 'Delhi',
      pincode: '110078',
    },
    joinedAt: '2026-04-18',
  }),
  buildAdminProviderBase({
    id: 'PRV-2026-0104',
    name: 'SecOps Guild',
    ownerName: 'Devendra Chauhan',
    providerType: 'PRIVATE',
    primaryPhone: '+91 40 2311 6600',
    secondaryPhone: null,
    websiteUrl: 'https://secopsguild.example.org',
    address: {
      addressLine: 'HITEC City Phase 2, Madhapur',
      city: 'Hyderabad',
      district: 'Rangareddy',
      state: 'Telangana',
      pincode: '500081',
    },
    joinedAt: '2026-07-09',
  }),
  buildAdminProviderBase({
    id: 'PRV-2026-0105',
    name: 'DataForge Public Polytechnic',
    ownerName: 'Dr. Kavitha Subramanian',
    providerType: 'GOVERNMENT',
    primaryPhone: '+91 44 2254 8100',
    secondaryPhone: null,
    websiteUrl: 'https://dataforge.gov.example.in',
    address: {
      addressLine: '19 Sardar Patel Road, Guindy',
      city: 'Chennai',
      district: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600025',
    },
    joinedAt: '2026-06-21',
  }),
]

export const INITIAL_ADMIN_STUDENTS: AdminStudentDetail[] = [
  {
    ...INITIAL_STUDENT_PROFILE,
    createdAt: '2026-05-18',
    updatedAt: '2026-12-01',
    enrollments: INITIAL_ENROLLMENTS,
  },
  {
    id: 'STU-2026-0421',
    name: 'Riya Kulkarni',
    dateOfBirth: '2000-09-22',
    lastQualification: 'undergrad',
    educations: [
      {
        id: 'edu-rk-1',
        qualification: 'undergrad',
        institution: 'COEP Technological University',
        fieldOfStudy: 'B.Tech in Information Technology',
        startYear: '2018',
        endYear: '2022',
        gradeOrPercentage: '8.9 CGPA',
      },
    ],
    primaryPhone: '+91 98220 55411',
    secondaryPhone: null,
    employmentStatus: 'Employed',
    employer: 'CloudOps India',
    currentRole: 'Junior DevOps Engineer',
    presentAddress: {
      addressLine: 'Flat 12, Kothrud Enclave',
      city: 'Pune',
      district: 'Pune',
      state: 'Maharashtra',
      pincode: '411038',
    },
    permanentAddress: {
      addressLine: 'Flat 12, Kothrud Enclave',
      city: 'Pune',
      district: 'Pune',
      state: 'Maharashtra',
      pincode: '411038',
    },
    sameAsPresentAddress: true,
    createdAt: '2026-06-10',
    updatedAt: '2026-11-29',
    enrollments: [
      {
        id: 'enr-rk-1',
        courseId: 'course-k8s-prod',
        courseName: 'Kubernetes & Cloud-Native Microservices',
        providerName: 'Apex Cloud Academy',
        status: 'IN_PROGRESS',
        progressPercent: 72,
        lastWatchedVideoId: 'vid-k3',
        lastWatchedVideoTitle: 'Module 3: StatefulSets & Autoscaling',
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
        id: 'enr-rk-2',
        courseId: 'course-cicd-tf',
        courseName: 'CI/CD Automation with Terraform & AWS',
        providerName: 'Apex Cloud Academy',
        status: 'COMPLETED',
        progressPercent: 100,
        lastWatchedVideoId: 'vid-tf3',
        lastWatchedVideoTitle: 'Module 3: Drift Detection & Rollbacks',
        certificateId: 'cert-rk-2',
        certificateUrl: 'https://skilltrack.local/certificates/terraform.pdf',
        kickReason: null,
        rejoinRequested: false,
        providerUntrusted: false,
        trustAlertMessage: null,
        remedyEligible: false,
        remedyClaimedCourseName: null,
      },
    ],
  },
  {
    id: 'STU-2026-0435',
    name: 'Sneha Iyer',
    dateOfBirth: '2002-02-17',
    lastQualification: 'undergrad',
    educations: [
      {
        id: 'edu-si-1',
        qualification: 'undergrad',
        institution: 'NIT Tiruchirappalli',
        fieldOfStudy: 'B.Tech in Computer Science',
        startYear: '2020',
        endYear: '2024',
        gradeOrPercentage: '9.1 CGPA',
      },
    ],
    primaryPhone: '+91 98401 22319',
    secondaryPhone: null,
    employmentStatus: 'Seeking Opportunities',
    employer: null,
    currentRole: 'Backend Developer Candidate',
    presentAddress: {
      addressLine: '44 Indira Nagar, Adyar',
      city: 'Chennai',
      district: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600020',
    },
    permanentAddress: {
      addressLine: '44 Indira Nagar, Adyar',
      city: 'Chennai',
      district: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600020',
    },
    sameAsPresentAddress: true,
    createdAt: '2026-08-01',
    updatedAt: '2026-11-30',
    enrollments: [
      {
        id: 'enr-si-1',
        courseId: 'course-spring-micro',
        courseName: 'Spring Boot Microservices & System Design',
        providerName: 'CraftCode Labs',
        status: 'IN_PROGRESS',
        progressPercent: 88,
        lastWatchedVideoId: 'vid-15',
        lastWatchedVideoTitle: 'Module 15: Integration Testing & Observability',
        certificateId: null,
        certificateUrl: null,
        kickReason: null,
        rejoinRequested: false,
        providerUntrusted: false,
        trustAlertMessage: null,
        remedyEligible: false,
        remedyClaimedCourseName: null,
      },
    ],
  },
  {
    id: 'STU-2026-0449',
    name: 'Karthik Venkataraman',
    dateOfBirth: '1999-11-08',
    lastQualification: 'post-grad',
    educations: [
      {
        id: 'edu-kv-1',
        qualification: 'post-grad',
        institution: 'IIIT Hyderabad',
        fieldOfStudy: 'M.Tech in Cloud & Distributed Systems',
        startYear: '2021',
        endYear: '2023',
        gradeOrPercentage: '9.3 CGPA',
      },
      {
        id: 'edu-kv-2',
        qualification: 'undergrad',
        institution: 'CEG, Anna University',
        fieldOfStudy: 'B.E. in Computer Science',
        startYear: '2017',
        endYear: '2021',
        gradeOrPercentage: '8.8 CGPA',
      },
    ],
    primaryPhone: '+91 98490 77812',
    secondaryPhone: '+91 90001 44512',
    employmentStatus: 'Full-Time Student',
    employer: null,
    currentRole: 'Security & Cloud Track Learner',
    presentAddress: {
      addressLine: 'Flat 405, Gachibowli Scholar Residences',
      city: 'Hyderabad',
      district: 'Rangareddy',
      state: 'Telangana',
      pincode: '500032',
    },
    permanentAddress: {
      addressLine: '12 Besant Avenue, Adyar',
      city: 'Chennai',
      district: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600020',
    },
    sameAsPresentAddress: false,
    createdAt: '2026-07-12',
    updatedAt: '2026-12-01',
    enrollments: [
      {
        id: 'enr-kv-1',
        courseId: 'course-oauth-sec',
        courseName: 'Zero-Trust APIs, OAuth 2.0 & AppSec',
        providerName: 'SecOps Guild',
        status: 'COMPLETED',
        progressPercent: 100,
        lastWatchedVideoId: 'vid-sec-24',
        lastWatchedVideoTitle: 'Module 24: Automated SAST/DAST Gates',
        certificateId: 'cert-kv-1',
        certificateUrl: 'https://skilltrack.local/certificates/oauth-sec.pdf',
        kickReason: null,
        rejoinRequested: false,
        providerUntrusted: false,
        trustAlertMessage: null,
        remedyEligible: false,
        remedyClaimedCourseName: null,
      },
      {
        id: 'enr-kv-2',
        courseId: 'course-iac-gov',
        courseName: 'Terraform & Observability at Scale',
        providerName: 'National Skill Cloud Institute',
        status: 'IN_PROGRESS',
        progressPercent: 54,
        lastWatchedVideoId: 'vid-iac-12',
        lastWatchedVideoTitle: 'Module 12: Prometheus Alerting Runbooks',
        certificateId: null,
        certificateUrl: null,
        kickReason: null,
        rejoinRequested: false,
        providerUntrusted: false,
        trustAlertMessage: null,
        remedyEligible: false,
        remedyClaimedCourseName: null,
      },
    ],
  },
]

export const INITIAL_KICKED_PROVIDERS: KickedProviderRecord[] = [
  {
    providerId: 'PRV-2026-0089',
    name: 'NovaTech Institute',
    ownerName: 'Mahesh Verma',
    removedAt: '2026-11-24',
    removedByAdminId: 'ADM-2026-0001',
    reason:
      'Repeated verification failures for instructor credentials and unapproved syllabus edits.',
    providerSnapshot: {
      id: 'PRV-2026-0089',
      name: 'NovaTech Institute',
      ownerName: 'Mahesh Verma',
      providerType: 'PRIVATE',
      primaryPhone: '+91 80 2841 3300',
      secondaryPhone: null,
      websiteUrl: 'https://novatech-inst.example.edu',
      address: {
        addressLine: 'Block B, Electronic City Phase 1',
        city: 'Bengaluru',
        district: 'Bengaluru Urban',
        state: 'Karnataka',
        pincode: '560100',
      },
      runningCoursesCount: 0,
      discontinuedCoursesCount: 2,
      avgRating: 3.4,
      enlistedStudentsCount: 15,
      joinedAt: '2026-05-04',
    },
  },
]

export const INITIAL_KICKED_STUDENTS: KickedStudentRecord[] = [
  {
    studentId: 'STU-2026-0392',
    name: 'Siddharth Deshmukh',
    removedAt: '2026-11-21',
    removedByAdminId: 'ADM-2026-0001',
    reason:
      'Multiple verified plagiarism flags on capstone lab submissions across cohorts.',
    studentSnapshot: {
      id: 'STU-2026-0392',
      name: 'Siddharth Deshmukh',
      dateOfBirth: '2001-03-19',
      lastQualification: 'undergrad',
      educations: [
        {
          id: 'edu-sd-1',
          qualification: 'undergrad',
          institution: 'MIT World Peace University',
          fieldOfStudy: 'B.Tech in Electronics & Communication',
          startYear: '2019',
          endYear: '2023',
          gradeOrPercentage: '7.9 CGPA',
        },
      ],
      primaryPhone: '+91 98230 91820',
      secondaryPhone: null,
      employmentStatus: 'Seeking Opportunities',
      employer: null,
      currentRole: 'Cloud Support Trainee',
      presentAddress: {
        addressLine: '28 Paud Road, Rambaug Colony',
        city: 'Pune',
        district: 'Pune',
        state: 'Maharashtra',
        pincode: '411038',
      },
      permanentAddress: {
        addressLine: '28 Paud Road, Rambaug Colony',
        city: 'Pune',
        district: 'Pune',
        state: 'Maharashtra',
        pincode: '411038',
      },
      sameAsPresentAddress: true,
      createdAt: '2026-07-02',
      updatedAt: '2026-11-21',
      enrollments: [],
    },
  },
  {
    studentId: 'STU-2026-0378',
    name: 'Neha Sharma',
    removedAt: '2026-11-16',
    removedByAdminId: 'ADM-2026-0001',
    reason:
      'Abusive comments reported in course review threads after formal warning.',
    studentSnapshot: {
      id: 'STU-2026-0378',
      name: 'Neha Sharma',
      dateOfBirth: '1998-08-29',
      lastQualification: 'post-grad',
      educations: [
        {
          id: 'edu-ns-1',
          qualification: 'post-grad',
          institution: 'Delhi Technological University',
          fieldOfStudy: 'M.Sc in Software Systems',
          startYear: '2020',
          endYear: '2022',
          gradeOrPercentage: '8.4 CGPA',
        },
      ],
      primaryPhone: '+91 98112 64500',
      secondaryPhone: null,
      employmentStatus: 'Employed',
      employer: 'MetroByte Services',
      currentRole: 'QA Automation Analyst',
      presentAddress: {
        addressLine: 'B-19 Lajpat Nagar II',
        city: 'New Delhi',
        district: 'South East Delhi',
        state: 'Delhi',
        pincode: '110024',
      },
      permanentAddress: {
        addressLine: 'B-19 Lajpat Nagar II',
        city: 'New Delhi',
        district: 'South East Delhi',
        state: 'Delhi',
        pincode: '110024',
      },
      sameAsPresentAddress: true,
      createdAt: '2026-06-14',
      updatedAt: '2026-11-16',
      enrollments: [],
    },
  },
]

export function toRestoredProviderRecord(
  record: KickedProviderRecord,
): AdminProviderRecord {
  if (record.providerSnapshot) {
    return record.providerSnapshot
  }
  return {
    id: record.providerId,
    name: record.name,
    ownerName: record.ownerName,
    providerType: 'PRIVATE',
    primaryPhone: '+91 80 0000 0000',
    secondaryPhone: null,
    websiteUrl: 'https://skilltrack.local',
    address: {
      addressLine: 'Restored organization record',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pincode: '560001',
    },
    runningCoursesCount: 0,
    discontinuedCoursesCount: 0,
    avgRating: 0,
    enlistedStudentsCount: 0,
    joinedAt: record.removedAt,
  }
}

export function toRestoredStudentRecord(
  record: KickedStudentRecord,
  restoredDate: string,
): AdminStudentDetail {
  if (record.studentSnapshot) {
    return {
      ...record.studentSnapshot,
      updatedAt: restoredDate,
    }
  }
  return {
    id: record.studentId,
    name: record.name,
    dateOfBirth: '2000-01-01',
    lastQualification: 'undergrad',
    educations: [],
    primaryPhone: '+91 90000 00000',
    secondaryPhone: null,
    employmentStatus: 'Seeking Opportunities',
    employer: null,
    currentRole: 'Restored Learner',
    presentAddress: {
      addressLine: 'Restored learner record',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pincode: '560001',
    },
    permanentAddress: {
      addressLine: 'Restored learner record',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pincode: '560001',
    },
    sameAsPresentAddress: true,
    createdAt: record.removedAt,
    updatedAt: restoredDate,
    enrollments: [],
  }
}

export function formatAdminAddress(address: Address): string {
  return [
    address.addressLine,
    address.city,
    address.district,
    address.state,
    address.pincode,
  ]
    .filter(Boolean)
    .join(', ')
}

export function computeWaitingDays(
  submittedAt: string,
  referenceDate: Date = new Date(),
): number {
  const submitted = parseDateKey(submittedAt)
  if (!submitted) return 0
  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  )
  const diffMs = todayMidnight.getTime() - submitted.getTime()
  return Math.max(0, Math.round(diffMs / 86_400_000))
}

export function toAdminProviderRecord(
  provider: PendingProvider,
  joinedAt: string,
): AdminProviderRecord {
  const { submittedAt: _submittedAt, ...profile } = provider
  return {
    ...profile,
    runningCoursesCount: 0,
    discontinuedCoursesCount: 0,
    avgRating: 0,
    enlistedStudentsCount: 0,
    joinedAt,
  }
}

function notifyAdminStoreUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ADMIN_STORE_UPDATED_EVENT))
  }
}

function readStoredList<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as T[]) : fallback
  } catch {
    return fallback
  }
}

function writeStoredList<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items))
    notifyAdminStoreUpdated()
  } catch {
    // Ignore storage access errors
  }
}

export function loadPendingProviders(): PendingProvider[] {
  return readStoredList(
    PENDING_PROVIDERS_STORAGE_KEY,
    INITIAL_PENDING_PROVIDERS,
  )
}

export function savePendingProviders(items: PendingProvider[]): void {
  writeStoredList(PENDING_PROVIDERS_STORAGE_KEY, items)
}

export function loadAdminProviders(): AdminProviderRecord[] {
  const stored = readStoredList(
    ADMIN_PROVIDERS_STORAGE_KEY,
    INITIAL_ADMIN_PROVIDERS,
  )
  const liveProfile = loadProviderProfile()
  return stored.map((provider) => {
    if (provider.id !== INITIAL_PROVIDER_PROFILE.id) {
      return provider
    }
    const merged: AdminProviderRecord = {
      ...provider,
      ...liveProfile,
    }
    const liveCourses = getCoursesForAdminProvider(merged)
    return {
      ...merged,
      ...summarizeProviderCourses(liveCourses),
    }
  })
}

export function saveAdminProviders(items: AdminProviderRecord[]): void {
  writeStoredList(ADMIN_PROVIDERS_STORAGE_KEY, items)
}

export function loadPendingReviewDecisions(): PendingReviewDecisionRecord[] {
  return readStoredList(
    PENDING_DECISIONS_STORAGE_KEY,
    INITIAL_PENDING_REVIEW_DECISIONS,
  )
}

export function savePendingReviewDecisions(
  items: PendingReviewDecisionRecord[],
): void {
  writeStoredList(PENDING_DECISIONS_STORAGE_KEY, items)
}

export function loadKickedProviders(): KickedProviderRecord[] {
  return readStoredList(
    KICKED_PROVIDERS_STORAGE_KEY,
    INITIAL_KICKED_PROVIDERS,
  )
}

export function saveKickedProviders(items: KickedProviderRecord[]): void {
  writeStoredList(KICKED_PROVIDERS_STORAGE_KEY, items)
}

export function loadAdminStudents(): AdminStudentDetail[] {
  const stored = readStoredList(
    ADMIN_STUDENTS_STORAGE_KEY,
    INITIAL_ADMIN_STUDENTS,
  )
  const liveProfile = loadStudentProfile()
  const liveEnrollments = loadStudentEnrollments()
  return stored.map((student) =>
    student.id === INITIAL_STUDENT_PROFILE.id
      ? {
          ...student,
          ...liveProfile,
          enrollments: liveEnrollments,
        }
      : student,
  )
}

export function saveAdminStudents(items: AdminStudentDetail[]): void {
  writeStoredList(ADMIN_STUDENTS_STORAGE_KEY, items)
}

export function loadKickedStudents(): KickedStudentRecord[] {
  return readStoredList(KICKED_STUDENTS_STORAGE_KEY, INITIAL_KICKED_STUDENTS)
}

export function saveKickedStudents(items: KickedStudentRecord[]): void {
  writeStoredList(KICKED_STUDENTS_STORAGE_KEY, items)
}
