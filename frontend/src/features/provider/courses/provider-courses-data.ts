import { CATALOG_CAREER_ROLES } from '@/features/student/roles/student-roles-data'
import { INITIAL_STUDENT_PROFILE } from '@/features/student/profile/student-profile-data'
import type {
  CourseDifficulty,
  CourseStatus,
  CourseVideo,
  ProviderCourse,
} from '@/types/provider'
import type { StudentProfile } from '@/types/student'

export const MAX_PDF_BYTES = 10 * 1024 * 1024 // 10 MB
export const MAX_VIDEO_BYTES = 200 * 1024 * 1024 // < 200 MB per MP4 lesson

export const COURSE_LEVEL_OPTIONS: readonly CourseDifficulty[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
]

export const COURSE_STATUS_LABELS: Record<CourseStatus, string> = {
  AVAILABLE: 'Available',
  DISCONTINUED: 'Discontinued',
  SUSPENDED_UNTRUSTED_PROVIDER: 'Suspended',
}

export const PROVIDER_SKILL_SUGGESTIONS: string[] = Array.from(
  new Set(CATALOG_CAREER_ROLES.flatMap((role) => role.requiredSkills)),
).sort((a, b) => a.localeCompare(b))

/**
 * Formats a byte size into a compact human-readable KB or MB string.
 */
export function formatFileSize(bytes: number | null | undefined): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) {
    return '0 KB'
  }
  const mb = bytes / (1024 * 1024)
  if (mb >= 1) {
    return `${mb >= 100 ? mb.toFixed(0) : mb.toFixed(1)} MB`
  }
  const kb = Math.max(1, Math.round(bytes / 1024))
  return `${kb} KB`
}

/**
 * Returns a clean display title derived from a file name without extension.
 */
export function stripFileExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
}

export function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
}

export function isMp4File(file: File): boolean {
  return file.type === 'video/mp4' || /\.mp4$/i.test(file.name)
}

/**
 * Validates that an uploaded document is a PDF within the 10 MB limit.
 */
export function validatePdfFile(file: File): string | null {
  if (!isPdfFile(file)) {
    return `"${file.name}" must be a PDF (.pdf) file.`
  }
  if (file.size <= 0) {
    return `"${file.name}" appears to be empty.`
  }
  if (file.size > MAX_PDF_BYTES) {
    return `"${file.name}" is ${formatFileSize(file.size)}, which exceeds the 10 MB PDF limit.`
  }
  return null
}

/**
 * Validates that an uploaded lesson video is an MP4 strictly under 200 MB.
 */
export function validateMp4VideoFile(file: File): string | null {
  if (!isMp4File(file)) {
    return `"${file.name}" must be uploaded in MP4 (.mp4) format.`
  }
  if (file.size <= 0) {
    return `"${file.name}" appears to be empty.`
  }
  if (file.size >= MAX_VIDEO_BYTES) {
    return `"${file.name}" is ${formatFileSize(file.size)}. Each MP4 video must be under 200 MB.`
  }
  return null
}

/**
 * Moves a video item within a list and recalculates 1-based sequence indices.
 */
export function reorderVideos(
  videos: CourseVideo[],
  fromIndex: number,
  toIndex: number,
): CourseVideo[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= videos.length ||
    toIndex >= videos.length ||
    fromIndex === toIndex
  ) {
    return videos
  }
  const next = [...videos]
  const [moved] = next.splice(fromIndex, 1)
  if (!moved) return videos
  next.splice(toIndex, 0, moved)
  return next.map((video, index) => ({
    ...video,
    orderIndex: index + 1,
  }))
}

const SAMPLE_STUDENT_RIYA: StudentProfile = {
  id: 'STU-2026-0509',
  name: 'Riya Nair',
  dateOfBirth: '2000-09-22',
  lastQualification: 'undergrad',
  educations: [
    {
      id: 'edu-riya-1',
      qualification: 'undergrad',
      institution: 'Cochin University of Science and Technology',
      fieldOfStudy: 'B.Tech in Information Technology',
      startYear: '2018',
      endYear: '2022',
      gradeOrPercentage: '8.9 CGPA',
    },
  ],
  primaryPhone: '+91 98450 21908',
  secondaryPhone: null,
  employmentStatus: 'Employed',
  employer: 'CloudScale Operations',
  currentRole: 'Associate Site Reliability Engineer',
  presentAddress: {
    addressLine: '14, Indiranagar 100 Feet Road',
    city: 'Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    pincode: '560038',
  },
  permanentAddress: {
    addressLine: '7, Marine Drive Avenue',
    city: 'Kochi',
    district: 'Ernakulam',
    state: 'Kerala',
    pincode: '682031',
  },
  sameAsPresentAddress: false,
}

const SAMPLE_STUDENT_KABIR: StudentProfile = {
  id: 'STU-2026-0614',
  name: 'Kabir Sharma',
  dateOfBirth: '1999-11-08',
  lastQualification: 'post-grad',
  educations: [
    {
      id: 'edu-kabir-1',
      qualification: 'post-grad',
      institution: 'COEP Technological University',
      fieldOfStudy: 'M.Tech in Cloud Systems',
      startYear: '2021',
      endYear: '2023',
      gradeOrPercentage: '9.1 CGPA',
    },
  ],
  primaryPhone: '+91 97654 11820',
  secondaryPhone: '+91 97654 11821',
  employmentStatus: 'Seeking Opportunities',
  employer: null,
  currentRole: 'Platform Engineering Intern',
  presentAddress: {
    addressLine: '204, Baner Pashan Link Road',
    city: 'Pune',
    district: 'Pune',
    state: 'Maharashtra',
    pincode: '411021',
  },
  permanentAddress: {
    addressLine: '204, Baner Pashan Link Road',
    city: 'Pune',
    district: 'Pune',
    state: 'Maharashtra',
    pincode: '411021',
  },
  sameAsPresentAddress: true,
}

const SAMPLE_STUDENT_MEERA: StudentProfile = {
  id: 'STU-2026-0731',
  name: 'Meera Krishnan',
  dateOfBirth: '2002-02-17',
  lastQualification: 'undergrad',
  educations: [
    {
      id: 'edu-meera-1',
      qualification: 'undergrad',
      institution: 'Anna University, Guindy',
      fieldOfStudy: 'B.E. in Computer Science',
      startYear: '2020',
      endYear: '2024',
      gradeOrPercentage: '8.5 CGPA',
    },
  ],
  primaryPhone: '+91 94440 88219',
  secondaryPhone: null,
  employmentStatus: 'Full-Time Student',
  employer: null,
  currentRole: 'Final Year Fellow',
  presentAddress: {
    addressLine: '88, Lattice Bridge Road, Adyar',
    city: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '600020',
  },
  permanentAddress: {
    addressLine: '88, Lattice Bridge Road, Adyar',
    city: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '600020',
  },
  sameAsPresentAddress: true,
}

const SAMPLE_STUDENT_ARJUN: StudentProfile = {
  id: 'STU-2026-0825',
  name: 'Arjun Deshmukh',
  dateOfBirth: '2000-06-03',
  lastQualification: 'undergrad',
  educations: [
    {
      id: 'edu-arjun-1',
      qualification: 'undergrad',
      institution: 'NIT Nagpur',
      fieldOfStudy: 'B.Tech in Electronics & Computing',
      startYear: '2018',
      endYear: '2022',
      gradeOrPercentage: '8.2 CGPA',
    },
  ],
  primaryPhone: '+91 99220 77315',
  secondaryPhone: null,
  employmentStatus: 'Employed',
  employer: 'NexaOps Infrastructure',
  currentRole: 'DevOps Analyst',
  presentAddress: {
    addressLine: '19, HITEC City Main Road',
    city: 'Hyderabad',
    district: 'Rangareddy',
    state: 'Telangana',
    pincode: '500081',
  },
  permanentAddress: {
    addressLine: '54, Civil Lines',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    pincode: '440001',
  },
  sameAsPresentAddress: false,
}

export const INITIAL_PROVIDER_COURSES: ProviderCourse[] = [
  {
    id: 'course-k8s-prod',
    name: 'Kubernetes & Cloud-Native Microservices',
    description:
      'Design resilient microservice topologies, automate Helm deployments, configure autoscaling, and run production Kubernetes workloads on AWS.',
    level: 'Advanced',
    durationDays: 45,
    avgRating: 4.9,
    status: 'AVAILABLE',
    skills: ['Kubernetes', 'Microservices', 'AWS', 'Docker'],
    certificatePdfUrl: '#certificate-kubernetes-cloud-native.pdf',
    certificateFileName: 'Apex-Kubernetes-Microservices-Certificate.pdf',
    certificateSizeBytes: 1_420_000,
    materials: [
      {
        id: 'mat-k8s-1',
        title: 'Cluster Architecture & Pod Scheduling Handbook',
        fileName: '01-cluster-architecture-scheduling.pdf',
        fileUrl: '#01-cluster-architecture-scheduling.pdf',
        sizeBytes: 3_240_000,
      },
      {
        id: 'mat-k8s-2',
        title: 'Helm Charts, Ingress & TLS Zero-Downtime Rollouts',
        fileName: '02-helm-ingress-tls-guide.pdf',
        fileUrl: '#02-helm-ingress-tls-guide.pdf',
        sizeBytes: 2_890_000,
      },
      {
        id: 'mat-k8s-3',
        title: 'Production EKS Troubleshooting Playbook',
        fileName: '03-eks-troubleshooting-playbook.pdf',
        fileUrl: '#03-eks-troubleshooting-playbook.pdf',
        sizeBytes: 4_120_000,
      },
    ],
    videos: [
      {
        id: 'vid-k8s-1',
        title: 'Module 1: Control Plane, Scheduler & etcd Deep Dive',
        orderIndex: 1,
        fileName: '01-control-plane-deep-dive.mp4',
        videoUrl: '#01-control-plane-deep-dive.mp4',
        sizeBytes: 138_400_000,
        durationLabel: '28m',
      },
      {
        id: 'vid-k8s-2',
        title: 'Module 2: Microservice Networking, Services & Ingress',
        orderIndex: 2,
        fileName: '02-networking-services-ingress.mp4',
        videoUrl: '#02-networking-services-ingress.mp4',
        sizeBytes: 164_200_000,
        durationLabel: '34m',
      },
      {
        id: 'vid-k8s-3',
        title: 'Module 3: Horizontal Pod Autoscaling & Resource Quotas',
        orderIndex: 3,
        fileName: '03-hpa-autoscaling-quotas.mp4',
        videoUrl: '#03-hpa-autoscaling-quotas.mp4',
        sizeBytes: 149_500_000,
        durationLabel: '31m',
      },
      {
        id: 'vid-k8s-4',
        title: 'Module 4: Canary Releases & Circuit Breakers on EKS',
        orderIndex: 4,
        fileName: '04-canary-releases-eks.mp4',
        videoUrl: '#04-canary-releases-eks.mp4',
        sizeBytes: 181_900_000,
        durationLabel: '39m',
      },
    ],
    students: [
      {
        id: 'enr-k8s-1',
        profile: INITIAL_STUDENT_PROFILE,
        enrolledAt: '2026-10-18',
        progressPercent: 84,
        rating: 5,
        comment:
          'The canary rollout labs clarified EKS ingress routing better than any documentation I have read.',
        status: 'ENLISTED',
        kickReason: null,
        kickedAt: null,
      },
      {
        id: 'enr-k8s-2',
        profile: SAMPLE_STUDENT_RIYA,
        enrolledAt: '2026-10-29',
        progressPercent: 62,
        rating: 5,
        comment:
          'Clear step-by-step YAML walkthroughs and practical autoscaling benchmarks under load.',
        status: 'ENLISTED',
        kickReason: null,
        kickedAt: null,
      },
      {
        id: 'enr-k8s-3',
        profile: SAMPLE_STUDENT_KABIR,
        enrolledAt: '2026-11-12',
        progressPercent: 45,
        rating: 4.8,
        comment:
          'Loved the troubleshooting playbook PDF. Would enjoy one extra lab on multi-region failover.',
        status: 'ENLISTED',
        kickReason: null,
        kickedAt: null,
      },
      {
        id: 'enr-k8s-4',
        profile: SAMPLE_STUDENT_ARJUN,
        enrolledAt: '2026-09-25',
        progressPercent: 18,
        rating: 4.6,
        comment:
          'Solid foundational cluster explanation during week 1 before pausing my lab submissions.',
        status: 'KICKED',
        kickReason:
          'Repeatedly submitted another learner solution during peer-reviewed Helm lab checkpoints.',
        kickedAt: '2026-11-02',
      },
    ],
  },
  {
    id: 'course-cicd-tf',
    name: 'CI/CD Automation with Terraform & AWS',
    description:
      'Build automated build-test-deploy pipelines and provision repeatable cloud infrastructure across staging and production using Infrastructure as Code.',
    level: 'Intermediate',
    durationDays: 30,
    avgRating: 4.8,
    status: 'AVAILABLE',
    skills: ['CI/CD', 'Terraform', 'AWS', 'Git'],
    certificatePdfUrl: '#certificate-cicd-terraform-aws.pdf',
    certificateFileName: 'Apex-CICD-Terraform-AWS-Certificate.pdf',
    certificateSizeBytes: 1_180_000,
    materials: [
      {
        id: 'mat-tf-1',
        title: 'Modular Terraform State & Remote Locking Guide',
        fileName: '01-terraform-remote-state.pdf',
        fileUrl: '#01-terraform-remote-state.pdf',
        sizeBytes: 2_650_000,
      },
      {
        id: 'mat-tf-2',
        title: 'GitHub Actions OIDC & Artifact Signing Reference',
        fileName: '02-actions-oidc-artifact-signing.pdf',
        fileUrl: '#02-actions-oidc-artifact-signing.pdf',
        sizeBytes: 3_010_000,
      },
    ],
    videos: [
      {
        id: 'vid-tf-1',
        title: 'Module 1: Terraform State Backends & Drift Detection',
        orderIndex: 1,
        fileName: '01-terraform-state-drift.mp4',
        videoUrl: '#01-terraform-state-drift.mp4',
        sizeBytes: 122_800_000,
        durationLabel: '25m',
      },
      {
        id: 'vid-tf-2',
        title: 'Module 2: Multi-Stage CI Pipelines with Policy Checks',
        orderIndex: 2,
        fileName: '02-multistage-ci-pipelines.mp4',
        videoUrl: '#02-multistage-ci-pipelines.mp4',
        sizeBytes: 156_100_000,
        durationLabel: '32m',
      },
      {
        id: 'vid-tf-3',
        title: 'Module 3: Automated Staging-to-Production Promotion',
        orderIndex: 3,
        fileName: '03-staging-prod-promotion.mp4',
        videoUrl: '#03-staging-prod-promotion.mp4',
        sizeBytes: 141_900_000,
        durationLabel: '29m',
      },
    ],
    students: [
      {
        id: 'enr-tf-1',
        profile: SAMPLE_STUDENT_MEERA,
        enrolledAt: '2026-11-04',
        progressPercent: 72,
        rating: 4.9,
        comment:
          'OIDC federation without long-lived AWS keys immediately improved our team deployment setup.',
        status: 'ENLISTED',
        kickReason: null,
        kickedAt: null,
      },
      {
        id: 'enr-tf-2',
        profile: SAMPLE_STUDENT_RIYA,
        enrolledAt: '2026-11-15',
        progressPercent: 50,
        rating: 4.7,
        comment:
          'Clean module structure and helpful workspace isolation examples.',
        status: 'ENLISTED',
        kickReason: null,
        kickedAt: null,
      },
    ],
  },
  {
    id: 'course-linux-sre',
    name: 'Linux Diagnostics & Cloud Observability',
    description:
      'Master Linux process tracing, socket inspection, structured telemetry, and alert runbooks for reliable cloud services.',
    level: 'Beginner',
    durationDays: 21,
    avgRating: 4.6,
    status: 'AVAILABLE',
    skills: ['Linux', 'Observability', 'Docker', 'Python'],
    certificatePdfUrl: '#certificate-linux-observability.pdf',
    certificateFileName: 'Apex-Linux-Observability-Certificate.pdf',
    certificateSizeBytes: 980_000,
    materials: [
      {
        id: 'mat-lin-1',
        title: 'Linux Kernel Performance & Networking Cheatsheet',
        fileName: '01-linux-perf-cheatsheet.pdf',
        fileUrl: '#01-linux-perf-cheatsheet.pdf',
        sizeBytes: 1_940_000,
      },
      {
        id: 'mat-lin-2',
        title: 'SLI/SLO Definition & Alert Burn Rate Workbook',
        fileName: '02-slo-burn-rate-workbook.pdf',
        fileUrl: '#02-slo-burn-rate-workbook.pdf',
        sizeBytes: 2_310_000,
      },
    ],
    videos: [
      {
        id: 'vid-lin-1',
        title: 'Module 1: Process Trees, File Descriptors & strace',
        orderIndex: 1,
        fileName: '01-process-trees-strace.mp4',
        videoUrl: '#01-process-trees-strace.mp4',
        sizeBytes: 114_500_000,
        durationLabel: '22m',
      },
      {
        id: 'vid-lin-2',
        title: 'Module 2: Prometheus Metrics & Latency Histograms',
        orderIndex: 2,
        fileName: '02-prometheus-latency-histograms.mp4',
        videoUrl: '#02-prometheus-latency-histograms.mp4',
        sizeBytes: 132_700_000,
        durationLabel: '27m',
      },
    ],
    students: [
      {
        id: 'enr-lin-1',
        profile: SAMPLE_STUDENT_KABIR,
        enrolledAt: '2026-11-20',
        progressPercent: 90,
        rating: 4.6,
        comment:
          'Pacing is great for onboarding onto incident rotation with confidence.',
        status: 'ENLISTED',
        kickReason: null,
        kickedAt: null,
      },
    ],
  },
  {
    id: 'course-legacy-deploy',
    name: 'Legacy VM Provisioning & Shell Scripts',
    description:
      'Retiring track covering manual VM bootstrapping, init scripts, and basic deployment checklists superseded by Terraform & Kubernetes.',
    level: 'Intermediate',
    durationDays: 18,
    avgRating: 4.1,
    status: 'DISCONTINUED',
    skills: ['Linux', 'Git', 'CI/CD'],
    certificatePdfUrl: '#certificate-legacy-vm-provisioning.pdf',
    certificateFileName: 'Apex-Legacy-VM-Certificate.pdf',
    certificateSizeBytes: 860_000,
    materials: [
      {
        id: 'mat-leg-1',
        title: 'Legacy VM Provisioning Archive Guide',
        fileName: 'legacy-vm-archive-guide.pdf',
        fileUrl: '#legacy-vm-archive-guide.pdf',
        sizeBytes: 1_540_000,
      },
    ],
    videos: [
      {
        id: 'vid-leg-1',
        title: 'Module 1: Bash Systemd Service Wrappers',
        orderIndex: 1,
        fileName: '01-systemd-service-wrappers.mp4',
        videoUrl: '#01-systemd-service-wrappers.mp4',
        sizeBytes: 96_200_000,
        durationLabel: '19m',
      },
    ],
    students: [
      {
        id: 'enr-leg-1',
        profile: SAMPLE_STUDENT_MEERA,
        enrolledAt: '2026-07-08',
        progressPercent: 100,
        rating: 4.1,
        comment:
          'Completed before migrating our pipeline projects to the newer Terraform & AWS track.',
        status: 'ENLISTED',
        kickReason: null,
        kickedAt: null,
      },
    ],
  },
]
