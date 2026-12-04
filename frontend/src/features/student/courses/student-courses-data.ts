import type { ProviderType } from '@/types/common'
import type { CourseStatus } from '@/types/provider'

export type CourseDifficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export interface CatalogProvider {
  id: string
  name: string
  providerType: ProviderType
  city: string
  state: string
  websiteUrl: string
  tagline: string
  approved: boolean
}

export interface CatalogCourse {
  id: string
  name: string
  description: string
  providerId: string
  providerName: string
  level: CourseDifficulty
  durationDays: number
  avgRating: number
  enrolledCount: number
  skills: string[]
  materialsCount: number
  videosCount: number
  status: CourseStatus
  syllabusHighlights: string[]
}

export const CATALOG_PROVIDERS: CatalogProvider[] = [
  {
    id: 'PRV-2026-0101',
    name: 'Apex Cloud Academy',
    providerType: 'PRIVATE',
    city: 'Bengaluru',
    state: 'Karnataka',
    websiteUrl: 'https://apexcloud.example.edu',
    tagline: 'Hands-on cloud architecture, DevOps pipelines, and production SRE labs.',
    approved: true,
  },
  {
    id: 'PRV-2026-0102',
    name: 'CraftCode Labs',
    providerType: 'PRIVATE',
    city: 'Pune',
    state: 'Maharashtra',
    websiteUrl: 'https://craftcodelabs.example.dev',
    tagline: 'Full-stack TypeScript, Spring Boot APIs, and distributed backend design.',
    approved: true,
  },
  {
    id: 'PRV-2026-0104',
    name: 'SecOps Guild',
    providerType: 'PRIVATE',
    city: 'Hyderabad',
    state: 'Telangana',
    websiteUrl: 'https://secopsguild.example.org',
    tagline: 'Application security, OAuth 2.0 identity flows, and hardened containers.',
    approved: true,
  },
  {
    id: 'PRV-2026-0103',
    name: 'National Skill Cloud Institute',
    providerType: 'GOVERNMENT',
    city: 'New Delhi',
    state: 'Delhi',
    websiteUrl: 'https://nskillcloud.gov.example.in',
    tagline: 'Subsidized national certification tracks for cloud-native engineering.',
    approved: true,
  },
  {
    id: 'PRV-2026-0105',
    name: 'DataForge Public Polytechnic',
    providerType: 'GOVERNMENT',
    city: 'Chennai',
    state: 'Tamil Nadu',
    websiteUrl: 'https://dataforge.gov.example.in',
    tagline: 'Applied SQL engineering, scalable data stores, and API reliability.',
    approved: true,
  },
]

export const CATALOG_COURSES: CatalogCourse[] = [
  {
    id: 'course-k8s-prod',
    name: 'Kubernetes & Cloud-Native Microservices',
    description:
      'Design resilient microservice topologies, automate Helm deployments, and run production Kubernetes workloads on AWS.',
    providerId: 'PRV-2026-0101',
    providerName: 'Apex Cloud Academy',
    level: 'Advanced',
    durationDays: 45,
    avgRating: 4.9,
    enrolledCount: 3,
    skills: ['Kubernetes', 'Microservices', 'AWS', 'Docker'],
    materialsCount: 3,
    videosCount: 4,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Pod scheduling, autoscaling, and ingress routing',
      'Inter-service communication patterns and circuit breakers',
      'Deploying EKS workloads with zero-downtime rollouts',
    ],
  },
  {
    id: 'course-cicd-tf',
    name: 'CI/CD Automation with Terraform & AWS',
    description:
      'Build automated build-test-deploy pipelines and provision repeatable cloud infrastructure using Infrastructure as Code.',
    providerId: 'PRV-2026-0101',
    providerName: 'Apex Cloud Academy',
    level: 'Intermediate',
    durationDays: 30,
    avgRating: 4.8,
    enrolledCount: 2,
    skills: ['CI/CD', 'Terraform', 'AWS', 'Git'],
    materialsCount: 2,
    videosCount: 3,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Multi-stage GitHub Actions pipelines with artifact signing',
      'Modular Terraform state management and policy checks',
      'Automated preview and production promotion on AWS',
    ],
  },
  {
    id: 'course-linux-sre',
    name: 'Linux Diagnostics & Cloud Observability',
    description:
      'Master Linux process tracing, socket inspection, structured telemetry, and alert runbooks for reliable cloud services.',
    providerId: 'PRV-2026-0101',
    providerName: 'Apex Cloud Academy',
    level: 'Beginner',
    durationDays: 21,
    avgRating: 4.6,
    enrolledCount: 1,
    skills: ['Linux', 'Observability', 'Docker', 'Python'],
    materialsCount: 2,
    videosCount: 2,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Process trees, file descriptors, and strace inspection',
      'Prometheus latency histograms and SLO burn-rate workbooks',
      'Production incident runbooks for cloud hosts',
    ],
  },
  {
    id: 'course-spring-micro',
    name: 'Spring Boot Microservices & System Design',
    description:
      'Architect modular Java backends with REST APIs, event-driven messaging, and distributed observability.',
    providerId: 'PRV-2026-0102',
    providerName: 'CraftCode Labs',
    level: 'Intermediate',
    durationDays: 40,
    avgRating: 4.9,
    enrolledCount: 9,
    skills: ['Spring Boot', 'Microservices', 'PostgreSQL', 'System Design'],
    materialsCount: 22,
    videosCount: 42,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Service decomposition, API gateways, and idempotent REST contracts',
      'Transactional outbox patterns backed by PostgreSQL',
      'OpenTelemetry tracing, structured logging, and SLA budgets',
    ],
  },
  {
    id: 'course-react-arch',
    name: 'Production React & TypeScript Architecture',
    description:
      'Master strict TypeScript patterns, accessible component systems, client-side routing, and state workflows.',
    providerId: 'PRV-2026-0102',
    providerName: 'CraftCode Labs',
    level: 'Intermediate',
    durationDays: 28,
    avgRating: 4.7,
    enrolledCount: 7,
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'REST APIs'],
    materialsCount: 16,
    videosCount: 30,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Accessible design systems with composability patterns',
      'Strict TypeScript modeling and resilient API clients',
      'Code splitting, caching, and Web Vitals optimization',
    ],
  },
  {
    id: 'course-oauth-sec',
    name: 'Zero-Trust APIs, OAuth 2.0 & AppSec',
    description:
      'Secure backend and SPA workflows using OAuth 2.0/OIDC, token rotation, RBAC policies, and dependency auditing.',
    providerId: 'PRV-2026-0104',
    providerName: 'SecOps Guild',
    level: 'Intermediate',
    durationDays: 21,
    avgRating: 4.8,
    enrolledCount: 7,
    skills: ['OAuth 2.0', 'Spring Boot', 'REST APIs', 'Security'],
    materialsCount: 12,
    videosCount: 24,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Authorization Code + PKCE flows and short-lived JWT validation',
      'Role-based access guards and OWASP API Top 10 mitigations',
      'Automated SAST/DAST gates inside CI/CD workflows',
    ],
  },
  {
    id: 'course-k8s-sec',
    name: 'Container Hardening & Kubernetes Security',
    description:
      'Lock down Docker images, enforce Kubernetes network policies, and detect runtime anomalies in production clusters.',
    providerId: 'PRV-2026-0104',
    providerName: 'SecOps Guild',
    level: 'Advanced',
    durationDays: 35,
    avgRating: 4.6,
    enrolledCount: 6,
    skills: ['Kubernetes', 'Docker', 'Security', 'CI/CD'],
    materialsCount: 15,
    videosCount: 26,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Distroless multi-stage Dockerfiles and SBOM verification',
      'Namespace isolation, RBAC least privilege, and secret rotation',
      'Supply-chain signing inside automated CI/CD pipelines',
    ],
  },
  {
    id: 'course-cloud-foundations',
    name: 'National Cloud & Linux Foundations',
    description:
      'Government-backed foundational training on cloud compute, networking, AWS core services, and automation basics.',
    providerId: 'PRV-2026-0103',
    providerName: 'National Skill Cloud Institute',
    level: 'Beginner',
    durationDays: 25,
    avgRating: 4.9,
    enrolledCount: 6,
    skills: ['AWS', 'Linux', 'Docker', 'CI/CD'],
    materialsCount: 20,
    videosCount: 34,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Linux process model, networking diagnostics, and shell scripting',
      'AWS VPCs, IAM roles, compute instances, and managed object storage',
      'Containerizing web apps and shipping via simple CI/CD pipelines',
    ],
  },
  {
    id: 'course-iac-gov',
    name: 'Terraform & Observability at Scale',
    description:
      'Automate multi-environment cloud provisioning and monitor latency, saturation, and error budgets across services.',
    providerId: 'PRV-2026-0103',
    providerName: 'National Skill Cloud Institute',
    level: 'Intermediate',
    durationDays: 32,
    avgRating: 4.8,
    enrolledCount: 5,
    skills: ['Terraform', 'Observability', 'AWS', 'System Design'],
    materialsCount: 14,
    videosCount: 22,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Reusable Terraform modules for compute, databases, and VPCs',
      'Prometheus metrics, Grafana dashboards, and alerting runbooks',
      'Capacity planning and fault-injection drills',
    ],
  },
  {
    id: 'course-pg-perf',
    name: 'PostgreSQL Tuning & Data Modeling',
    description:
      'Write high-throughput SQL queries, design normalized schemas, pick the right indexes, and inspect execution plans.',
    providerId: 'PRV-2026-0105',
    providerName: 'DataForge Public Polytechnic',
    level: 'Intermediate',
    durationDays: 24,
    avgRating: 4.8,
    enrolledCount: 9,
    skills: ['PostgreSQL', 'SQL', 'System Design', 'Spring Boot'],
    materialsCount: 13,
    videosCount: 25,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'B-Tree, GIN, and partial indexes analyzed via EXPLAIN ANALYZE',
      'Connection pooling, lock contention, and zero-downtime migrations',
      'Partitioning and read-replica routing for growing workloads',
    ],
  },
  {
    id: 'course-graphql-py',
    name: 'FastAPI, GraphQL & Async Python Services',
    description:
      'Build strongly typed Python backend microservices with FastAPI, async PostgreSQL drivers, and GraphQL schemas.',
    providerId: 'PRV-2026-0105',
    providerName: 'DataForge Public Polytechnic',
    level: 'Beginner',
    durationDays: 28,
    avgRating: 4.6,
    enrolledCount: 7,
    skills: ['Python', 'FastAPI', 'GraphQL', 'PostgreSQL'],
    materialsCount: 15,
    videosCount: 27,
    status: 'AVAILABLE',
    syllabusHighlights: [
      'Async request lifecycles and Pydantic schema validation',
      'Federation-ready GraphQL resolvers and DataLoader batching',
      'Container packaging and automated integration testing',
    ],
  },
]
