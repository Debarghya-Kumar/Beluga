    # API Endpoint Style, Best Practices, and Security Plan

## Goal Description

This plan defines a resource-oriented REST API style for the new Spring Boot and Neon PostgreSQL backend.
The backend serves a Next.js client (`shadcn/ui` for role dashboards, Aceternity UI and ReactBits for the public landing site).
The design supports three roles from your diagrams: `student`, `course provider`, and `Admin`.
This plan does not inspect or copy the legacy backend.

---

## User Review Required

> [!IMPORTANT]
> **Resource Endpoints Instead of Role-Mirrored URLs**
> Do not duplicate CRUD paths per role (for example, `/student/courses` and `/provider/courses`).
> Use shared plural resource paths like `/api/v1/courses` instead.
> Enforce role permissions and ownership rules on the server for each request.

> [!CAUTION]
> **Server-Side Auth and Ownership Required**
> Never trust a user ID, role header, or status field from the browser.
> The server must check the signed session token and resource owner on every protected endpoint.

---

## Finalized Decisions

> [!IMPORTANT]
> **All Architecture Choices Finalized**
> - **Backend and DB:** Spring Boot with Spring Security (`oauth2-resource-server`) and Neon PostgreSQL.
> - **Frontend:** Next.js with `shadcn/ui` dashboards plus Aceternity UI and ReactBits for the public landing site.
> - **Auth transport:** Spring Boot `JwtEncoder` and `JwtDecoder` with a `BearerTokenResolver` reading `HttpOnly` cookies (browser) or `Authorization: Bearer` headers (API tools).
> - **Pending provider rejection:** Include `POST /api/v1/admin/providers/{providerId}/reject` with a required reason.
> - **Kicked provider remedy:** Stop provider courses automatically and keep earned certificates intact. Show an untrusted-provider alert on open, offer a free replacement course, and issue a `95%` off certification coupon.

---

## Proposed Changes

```mermaid
flowchart LR
    Pub["Next.js Public Site (Aceternity + ReactBits)"] --> Sec["Spring Security Filter Chain (Rate Limit, JWT Cookie, RBAC)"]
    Dash["Next.js Dashboards (shadcn/ui)"] --> Sec
    Sec -->|PermitAll| PublicRoutes["/api/v1/auth/*, /api/v1/public/*, GET /courses, GET /roles"]
    Sec -->|Authenticated| UserRoutes["/api/v1/me/*, /api/v1/ai/*"]
    Sec -->|Role + Owner Guard| ScopedRoutes["/api/v1/courses/*, /api/v1/students/*, /api/v1/providers/*"]
    Sec -->|ADMIN Role| AdminRoutes["/api/v1/admin/*"]
    PublicRoutes --> Service["Spring Service Layer (Checks, Ownership, Remedies)"]
    UserRoutes --> Service
    ScopedRoutes --> Service
    AdminRoutes --> Service
    Service --> Neon[("Neon PostgreSQL (Pooler + Flyway Direct)")]
    Service --> Obj["Object Storage (MP4 and PDF)"]
```

### 1. Endpoint URL Style and Routing Pattern

Use a hybrid **Resource-Oriented REST** layout under `/api/v1`.
Follow these five rules for every route:

1. **Use plural kebab-case nouns** for domain collections such as `/api/v1/courses` and `/api/v1/course-providers`.
2. **Use `/api/v1/me/*`** for pages that belong to the signed-in user (`Profile`, `Dashboard`).
3. **Use `/api/v1/admin/*`** only for admin moderation queues (`Pending Review`, `Kicked`).
4. **Use `/api/v1/ai/*`** for task endpoints (`Helper AI`) where the client submits input for analysis.
5. **Keep URLs decoupled from UI pages** so page redesigns in Next.js do not break API contracts.

---

### 2. Role and Page Endpoint Map

#### A. Shared Auth and Public Landing Routes

| Action | Method and Path | Access | Notes |
| --- | --- | --- | --- |
| Register account | `POST /api/v1/auth/register` | Public | Accepts `STUDENT` or `COURSE_PROVIDER` only |
| Authenticate user | `POST /api/v1/auth/login` | Public | Sets `HttpOnly` access and refresh cookies |
| Refresh session | `POST /api/v1/auth/refresh` | Cookie | Rotates refresh token and issues new access token |
| End session | `POST /api/v1/auth/logout` | Authenticated | Revokes refresh token and clears cookies |
| Landing highlights | `GET /api/v1/public/highlights` | Public | Returns aggregate counts without student PII |
| Public courses preview | `GET /api/v1/courses?sort=popularity,desc&size=6` | Public | Returns `AVAILABLE` courses only without student comments |
| Public roles preview | `GET /api/v1/roles` | Public | Returns career roles, skills, pay (LPA), and experience |

#### B. `student` Pages (Mapped From Your 5 Diagrams)

| Page | Method and Path | Purpose |
| --- | --- | --- |
| `Courses` | `GET /api/v1/providers?search=` | Search all course providers by name |
| `Courses` | `GET /api/v1/courses?sort=popularity,desc` | List most popular courses |
| `Courses` | `GET /api/v1/courses?providerId=&search=&skill=` | Filter courses by provider, course name, or skills |
| `Courses` | `GET /api/v1/me/courses/recommendations` | Suggest next course from uncovered role skills |
| `Courses` | `GET /api/v1/courses/{courseId}` | Read course details and any `providerUntrusted` warning flag |
| `Courses` | `POST /api/v1/courses/{courseId}/enrollments` | Enroll the signed-in student in a course |
| `Dashboard` | `GET /api/v1/me/enrollments?status=` | List courses with `providerUntrusted` alert and remedy status |
| `Dashboard` | `GET /api/v1/me/enrollments/{enrollmentId}/alternatives` | List free replacement courses from approved providers |
| `Dashboard` | `POST /api/v1/me/enrollments/{enrollmentId}/claim-alternative` | Enroll free in replacement course and issue `95%` off coupon |
| `Dashboard` | `GET /api/v1/me/coupons` | List student `95%` off certification coupons and status |
| `Dashboard` | `POST /api/v1/me/certificates/redeem-coupon` | Apply `95%` off coupon to a certification purchase |
| `Helper AI` | `POST /api/v1/ai/skill-gap` | Check skill gaps from resume and selected roles |
| `Helper AI` | `POST /api/v1/ai/course-suggestions` | Suggest next courses from missing role skills |
| `Dashboard` | `GET /api/v1/me/roles` | List all career roles selected by the student |
| `Dashboard` | `POST /api/v1/me/roles` | Add a selected goal role (`All Roles` and `Dashboard`) |
| `Dashboard` | `DELETE /api/v1/me/roles/{roleId}` | Remove a selected goal role |
| `Dashboard` | `GET /api/v1/me/certificates` | List all gathered certificates |
| `Dashboard` | `POST /api/v1/me/certificates` | Add an external certificate |
| `Dashboard` | `GET /api/v1/me/skills/summary` | Return total skill score and role-wise skill counts |
| `Dashboard` | `GET /api/v1/me/enrollments?status=` | List `COMPLETED`, `IN_PROGRESS`, or `KICKED` courses |
| `Dashboard` | `POST /api/v1/me/enrollments/{enrollmentId}/revise` | Restart finished course progress while keeping certificate |
| `Dashboard` | `PATCH /api/v1/me/enrollments/{enrollmentId}/progress` | Save last watched video position |
| `Dashboard` | `POST /api/v1/me/enrollments/{enrollmentId}/rejoin-requests` | Request rejoin from last position after a kick |
| `Dashboard` | `GET /api/v1/me/projects` | List all attached student projects |
| `Dashboard` | `POST /api/v1/me/projects` | Add a new project |
| `Dashboard` | `GET /api/v1/me/resumes` | List all uploaded resumes for the student |
| `Dashboard` | `POST /api/v1/me/resumes` | Upload a new resume |
| `Profile` | `GET /api/v1/me/profile` | Read student ID, profile, employment, and address |
| `Profile` | `PATCH /api/v1/me/profile` | Update allowed profile, employment, and address fields |
| `All Roles` | `GET /api/v1/roles?minPayLpa=&maxPayLpa=&minExp=&maxExp=&search=` | List roles with skills, pay filter (LPA), and experience filter |

**`student` `Profile` schema notes:**
- Keep `id` read-only and generate it on the server.
- Check `lastQualification` as an enum: `10th`, `12th`, `undergrad`, `post-grad`, or `phd`.
- Allow `secondaryPhone` to be `null`.
- Nest `address` with `addressLine`, `city`, `district`, `state`, and `pincode`.
- Store `employmentStatus`, `employer`, and `currentRole` in allowlisted DTO fields.

#### C. `course provider` Pages (Mapped From Your 4 Diagrams)

| Page | Method and Path | Purpose |
| --- | --- | --- |
| `Courses` | `GET /api/v1/me/courses` | List provider courses with `avgRating` and status |
| `Courses` | `POST /api/v1/courses` | Create course with name, description, level, skills, and `durationDays` |
| `Courses` | `GET /api/v1/courses/{courseId}` | Read course details, rating, status, skills, videos, and materials |
| `Courses` | `POST /api/v1/courses/{courseId}/uploads/presign` | Issue presigned upload URL for certificate PDF, material PDF, or MP4 video |
| `Courses` | `POST /api/v1/courses/{courseId}/materials` | Attach uploaded PDF study materials to the course |
| `Courses` | `POST /api/v1/courses/{courseId}/videos` | Attach ordered MP4 video metadata (`< 200 MB` each) |
| `Courses` | `PATCH /api/v1/courses/{courseId}/videos/reorder` | Save ordered video sequence for the course |
| `Courses` | `POST /api/v1/courses/{courseId}/discontinue` | Mark course as `DISCONTINUED` while keeping existing records |
| `Courses` | `GET /api/v1/courses/{courseId}/students` | List enlisted students with comment and profile link |
| `Courses` | `GET /api/v1/students/{studentId}` | Read one enlisted student profile (scoped to provider courses) |
| `Courses` | `POST /api/v1/courses/{courseId}/students/{studentId}/kick` | Kick enlisted student from course with a required reason |
| `Trainers` | `GET /api/v1/me/trainers` | List all instructors belonging to the signed-in provider |
| `Trainers` | `GET /api/v1/me/trainers/{trainerId}` | Read trainer ID, name, qualifications, assigned courses, and `avgRating` |
| `Trainers` | `POST /api/v1/me/trainers` | Add trainer with name, qualifications, phones, and address |
| `All Roles` | `GET /api/v1/roles?minPayLpa=&maxPayLpa=&minExp=&maxExp=` | List career roles with skills, pay filter (LPA), and experience filter |
| `Profile` | `GET /api/v1/me/profile` | Read provider name, owner, type (`PRIVATE` or `GOVERNMENT`), phones, website, and address |
| `Profile` | `PATCH /api/v1/me/profile` | Update allowed provider profile and address fields |

**`course provider` schema and upload notes:**
- Store course status as `AVAILABLE` or `DISCONTINUED`.
- Require `providerType` enum (`PRIVATE` or `GOVERNMENT`) on provider profile.
- Use shared nested `address` schema (`addressLine`, `city`, `district`, `state`, `pincode`) across students, trainers, and providers.
- Send large `mp4` videos (`< 200 MB`) and `pdf` files straight to object storage through presigned URLs.

#### D. `Admin` Pages (Mapped From Your 4 Diagrams)

| Page | Method and Path | Purpose |
| --- | --- | --- |
| `Pending Review` | `GET /api/v1/admin/providers?status=PENDING_REVIEW` | List course providers awaiting admin review |
| `Pending Review` | `GET /api/v1/admin/providers/{providerId}` | Read pending provider name, owner, type, phones, website, and address |
| `Pending Review` | `POST /api/v1/admin/providers/{providerId}/approve` | Approve pending provider account for login |
| `Pending Review` | `POST /api/v1/admin/providers/{providerId}/reject` | Reject pending provider with a required reason |
| `Kicked` | `GET /api/v1/admin/providers?status=KICKED` | List platform-kicked providers with `removedAt` and `reason` |
| `Kicked` | `POST /api/v1/admin/providers/{providerId}/restore` | Restore a kicked provider account |
| `Kicked` | `GET /api/v1/admin/students?status=KICKED` | List platform-kicked students with `removedAt` and `reason` |
| `Kicked` | `POST /api/v1/admin/students/{studentId}/restore` | Restore a kicked student account |
| `Students` | `GET /api/v1/students` | List, search, and paginate all students |
| `Students` | `GET /api/v1/students/{studentId}` | Read student profile, `employer` (nullable), `createdAt`, and `updatedAt` |
| `Students` | `GET /api/v1/students/{studentId}/enrollments?status=` | List student enrollments (`COMPLETED`, `IN_PROGRESS`, or `KICKED`) |
| `Students` | `POST /api/v1/admin/students/{studentId}/kick` | Kick student from platform with required reason |
| `Course Providers` | `GET /api/v1/providers` | List, search, and paginate all course providers |
| `Course Providers` | `GET /api/v1/providers/{providerId}` | Read provider profile, owner, type, phones, website, and address |
| `Course Providers` | `GET /api/v1/providers/{providerId}/courses?status=` | List provider courses with `avgRating` (`AVAILABLE` or `DISCONTINUED`) |
| `Course Providers` | `POST /api/v1/admin/providers/{providerId}/kick` | Kick provider, stop its courses, and unlock student remedies |

**`Admin` domain separation rules:**
- Keep **course-level kick** (`COURSE_PROVIDER` kicks a student from one course) separate from **platform-level kick** (`ADMIN` kicks a student or provider off the platform).
- Store `removedAt`, `removedByAdminId`, and `reason` on platform kicks so `Kicked` shows audit details cleanly.
- Require a non-empty `reason` string on server checks before running any `kick` or `reject` endpoint.
- When an Admin kicks a `course provider`, mark its active courses `SUSPENDED_UNTRUSTED_PROVIDER` and keep earned certificates valid.
- Return `providerUntrusted: true`, `trustAlertMessage`, and `remedyEligible: true` every time an affected student opens that course.

---

### 3. API Best Practices and Contract Rules

1. **Use consistent pagination on all list endpoints:**
   Accept `?page=1&size=20&sort=createdAt,desc` and cap `size` at `100`.
   Return `items`, `page`, `size`, `totalItems`, and `totalPages`.
2. **Use standard HTTP status codes:**
   Return `200` for reads and updates, `201` with a `Location` header for creates, and `204` for removals.
   Return `400` or `422` for bad input, `401` for missing auth, `403` for forbidden access, `404` for missing records, `409` for duplicates, and `429` for rate limits.
3. **Return RFC 9457 Problem Details for every error:**
   Standard error fields let Next.js forms map backend field errors directly to `shadcn/ui` inputs.

```json
{
  "type": "https://api.skilltrack.local/errors/validation-failed",
  "title": "Input validation failed",
  "status": 422,
  "detail": "One or more request fields failed checks.",
  "instance": "/api/v1/courses",
  "errors": [
    { "field": "title", "message": "Title must contain at least 3 characters." }
  ]
}
```

4. **Prefer soft removals and audit logs:**
   Store `kickedAt`, `kickedBy`, and `reason` instead of permanent row removal.
   Permanent row removal breaks enrollment reports and audit history.
5. **Write an OpenAPI 3.1 contract (`openapi.yaml`):**
   Generate TypeScript client types for Next.js directly from OpenAPI so frontend and backend stay aligned.

---

### 4. Security Architecture

1. **Use Spring Boot OAuth2 Resource Server with `HttpOnly` cookies:**
   Use `spring-boot-starter-oauth2-resource-server` (`JwtEncoder`, `JwtDecoder`, and `@PreAuthorize`) so Spring Security handles token checks natively.
   Add one `BearerTokenResolver` bean that reads the `access_token` `HttpOnly` cookie first and accepts `Authorization: Bearer` headers for tests.
   Store short-lived access tokens (`15` minutes) and rotating refresh tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
   Do not store tokens in `localStorage` because XSS scripts can read `localStorage`.
2. **Hash passwords with Argon2id or BCrypt:**
   Use Argon2id (or BCrypt with cost `12` or higher).
   Never include password hashes in API responses or logs.
3. **Block admin self-registration:**
   Reject `role=ADMIN` on `POST /api/v1/auth/register`.
   Create the first admin only through a server CLI seed or database migration.
4. **Gate pending and kicked accounts at auth checks:**
   Block `COURSE_PROVIDER` accounts in `PENDING_REVIEW` or `REJECTED` status from accessing protected endpoints.
   Block platform-kicked accounts (`KICKED` status) from logging in or using existing refresh tokens.
   Revoke active refresh tokens immediately when an Admin kicks a student or provider, and check `accountStatus` on protected routes.
   Return `403` with a clear machine code such as `ACCOUNT_PENDING_REVIEW` or `ACCOUNT_KICKED`.
5. **Prevent BOLA / IDOR and invalid state changes:**
   Check both role and ownership inside service logic.
   A provider must own `courseId` before updating, discontinuing, uploading media to, or kicking students from that course.
   Allow a provider to read `/api/v1/students/{studentId}` only when that student belongs to one of that provider's courses.
   A student must never read or change another student profile.
   Check enrollment status before `revise` (`COMPLETED`) or `rejoin-requests` (`KICKED`), and keep certificates immutable.
6. **Prevent mass assignment with explicit DTOs:**
   Never bind HTTP JSON directly to database models.
   Use dedicated Request DTOs that allowlist editable fields only (never accept `role`, `status`, or `providerId` on public updates).
7. **Restrict CORS and add CSRF defense:**
   Set CORS allowed origins to an explicit allowlist such as `http://localhost:3000` in development.
   Never pair `allowedOriginPatterns("*")` with `allowCredentials(true)` in production.
   Check the `Origin` header or use a double-submit CSRF token for cookie-authenticated writes.
8. **Harden `Helper AI` and all file uploads:**
   Limit resume files to `5` MB, PDFs to `10` MB, and MP4 course videos to `200` MB each.
   Check file magic bytes (`%PDF-`, MP4 `ftyp`, `DOCX`, `TXT`) and store files in object storage under random UUID keys.
   Require `http://` or `https://` scheme on `websiteUrl` so providers cannot inject `javascript:` links.
   Enforce strict per-user rate limits on `/api/v1/ai/*` and `/api/v1/auth/*`.
   Treat resume text and AI output as untrusted data to block prompt injection and XSS.
9. **Add security headers and neutral auth errors:**
   Send `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, and `Referrer-Policy` on responses.
   Return `"Invalid email or password"` for both unknown emails and wrong passwords on login.
10. **Protect free replacements, `95%` coupons, and public landing DTOs:**
   Generate coupon codes with a cryptographic RNG and bind each coupon to one `studentId` and `sourceEnrollmentId`.
   Enforce a unique database constraint on `source_enrollment_id` so a student claims at most one free replacement and coupon per kicked provider course.
   Redeem coupons inside one atomic SQL `UPDATE` (`WHERE id = :id AND student_id = :sid AND used_at IS NULL`) and compute the `95%` discount on the server.
   Return stripped public DTOs on `GET /api/v1/courses`, `GET /api/v1/providers`, and `GET /api/v1/public/highlights` without student PII or unapproved accounts.

---

### 5. Practical Rebuild Tips (Spring Boot, Neon, and Next.js)

- **Configure Neon PostgreSQL with two URLs:** Use Neon's `-pooler` URL for Spring Data JPA (`maximum-pool-size` around `5` to `10` with `sslmode=require`) and Neon's direct URL for Flyway migrations.
- **Load secrets from environment variables:** Keep Neon connection strings, JWT signing keys, and storage keys out of `application.properties` in Git.
- **Proxy API calls through Next.js rewrites:** Forward `/api/v1/*` from Next.js to Spring Boot so `HttpOnly` cookies stay same-origin and avoid CORS friction.
- **Keep Aceternity UI and ReactBits isolated:** Use Aceternity UI and ReactBits inside public landing pages with cached Next.js reads (`revalidate: 300`), and keep `shadcn/ui` clean for role dashboards.
- **Add Flyway migrations from day one:** Track every table, unique coupon constraint, and index in versioned SQL files.
- **Attach correlation IDs:** Read or create an `X-Request-Id` header on every request and log it without logging PII or secrets.
- **Design for `shadcn/ui` data tables:** Support server-side sorting, search (`q`), status filters, and pagination on `/courses`, `/students`, `/providers`, and `/admin/*`.

---

## Verification Plan

### Automated Checks (Once Backend Scaffolding Starts)
1. **Contract check:** Lint `openapi.yaml` and generate TypeScript types for Next.js.
2. **Auth and RBAC tests:** Test every endpoint with unauthenticated, `STUDENT`, `COURSE_PROVIDER`, `PENDING_REVIEW`, `KICKED`, and `ADMIN` tokens (`401` and `403` checks).
3. **BOLA ownership tests:** Test that Provider A receives `403` when updating Provider B courses.
4. **Coupon and remedy tests:** Test that an affected student claims one free replacement and one `95%` coupon, while duplicate claims return `409`.
5. **Rate-limit and input tests:** Test invalid payloads (`422`), mass-assignment attempts (ignored or `400`), and login burst limits (`429`).

### Manual Verification
- Approve this plan when ready to start Spring Boot, Flyway Neon SQL, and Next.js scaffolding.
- Review the updated request-flow diagram and all mapped endpoints against your full mindmap.
