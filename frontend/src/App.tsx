import { Suspense, lazy } from 'react'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { AppLayout } from '@/layouts/AppLayout'
import { PublicLayout } from '@/layouts/PublicLayout'
import { PublicMarketingLayout } from '@/layouts/PublicMarketingLayout'
import { ROUTES } from '@/routes/paths'

const LandingPage = lazy(() => import('@/public/LandingPage'))
const FeaturesPage = lazy(() => import('@/public/FeaturesPage'))
const CoursesShowcasePage = lazy(
  () => import('@/public/CoursesShowcasePage'),
)
const ReviewsPage = lazy(() => import('@/public/ReviewsPage'))
const AboutPage = lazy(() => import('@/public/AboutPage'))
const FooterComponent11Page = lazy(
  () => import('@/public/FooterComponent11Page'),
)
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'))

const StudentCoursesPage = lazy(() => import('@/pages/student/CoursesPage'))
const StudentHelperAiPage = lazy(() => import('@/pages/student/HelperAiPage'))
const StudentDashboardPage = lazy(() => import('@/pages/student/DashboardPage'))
const StudentProfilePage = lazy(() => import('@/pages/student/ProfilePage'))
const StudentAllRolesPage = lazy(() => import('@/pages/student/AllRolesPage'))
const CommonFeedbackPage = lazy(() => import('@/pages/common/FeedbackPage'))

const ProviderDashboardPage = lazy(
  () => import('@/pages/provider/DashboardPage'),
)
const ProviderCoursesPage = lazy(() => import('@/pages/provider/CoursesPage'))
const ProviderTrainersPage = lazy(() => import('@/pages/provider/TrainersPage'))
const ProviderAllRolesPage = lazy(() => import('@/pages/provider/AllRolesPage'))
const ProviderProfilePage = lazy(() => import('@/pages/provider/ProfilePage'))

const AdminDashboardPage = lazy(() => import('@/pages/admin/DashboardPage'))
const AdminPendingReviewPage = lazy(
  () => import('@/pages/admin/PendingReviewPage'),
)
const AdminKickedPage = lazy(() => import('@/pages/admin/KickedPage'))
const AdminStudentsPage = lazy(() => import('@/pages/admin/StudentsPage'))
const AdminCourseProvidersPage = lazy(
  () => import('@/pages/admin/CourseProvidersPage'),
)

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-svh bg-background" />}>
          <Routes>
          <Route element={<PublicMarketingLayout />}>
            <Route path={ROUTES.public.home} element={<LandingPage />} />
            <Route path={ROUTES.public.features} element={<FeaturesPage />} />
            <Route
              path={ROUTES.public.courses}
              element={<CoursesShowcasePage />}
            />
            <Route path={ROUTES.public.reviews} element={<ReviewsPage />} />
            <Route path={ROUTES.public.about} element={<AboutPage />} />
          </Route>

          <Route element={<PublicLayout />}>
            <Route path={ROUTES.public.login} element={<LoginPage />} />
            <Route path={ROUTES.public.register} element={<RegisterPage />} />
            <Route
              path="/footer-component-11"
              element={<FooterComponent11Page />}
            />
          </Route>

          <Route element={<AppLayout />}>
            <Route
              path={ROUTES.student.courses}
              element={<StudentCoursesPage />}
            />
            <Route
              path={ROUTES.student.helperAi}
              element={<StudentHelperAiPage />}
            />
            <Route
              path={ROUTES.student.dashboard}
              element={<StudentDashboardPage />}
            />
            <Route
              path={ROUTES.student.profile}
              element={<StudentProfilePage />}
            />
            <Route
              path={ROUTES.student.allRoles}
              element={<StudentAllRolesPage />}
            />
            <Route
              path={ROUTES.student.feedback}
              element={<CommonFeedbackPage />}
            />

            <Route
              path={ROUTES.provider.dashboard}
              element={<ProviderDashboardPage />}
            />
            <Route
              path={ROUTES.provider.courses}
              element={<ProviderCoursesPage />}
            />
            <Route
              path={ROUTES.provider.trainers}
              element={<ProviderTrainersPage />}
            />
            <Route
              path={ROUTES.provider.allRoles}
              element={<ProviderAllRolesPage />}
            />
            <Route
              path={ROUTES.provider.profile}
              element={<ProviderProfilePage />}
            />
            <Route
              path={ROUTES.provider.feedback}
              element={<CommonFeedbackPage />}
            />

            <Route
              path={ROUTES.admin.dashboard}
              element={<AdminDashboardPage />}
            />
            <Route
              path={ROUTES.admin.pendingReview}
              element={<AdminPendingReviewPage />}
            />
            <Route path={ROUTES.admin.kicked} element={<AdminKickedPage />} />
            <Route
              path={ROUTES.admin.students}
              element={<AdminStudentsPage />}
            />
            <Route
              path={ROUTES.admin.courseProviders}
              element={<AdminCourseProvidersPage />}
            />
            <Route
              path={ROUTES.admin.feedback}
              element={<CommonFeedbackPage />}
            />
          </Route>

          <Route path="*" element={<Navigate to={ROUTES.public.home} replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </MotionConfig>
  )
}

export default App
