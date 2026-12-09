import { Suspense, lazy } from 'react'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { AppLayout } from '@/layouts/AppLayout'
import { PublicLayout } from '@/layouts/PublicLayout'
import { ROUTES } from '@/routes/paths'

const LandingPage = lazy(() => import('@/public/LandingPage'))
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'))

const StudentCoursesPage = lazy(() => import('@/pages/student/CoursesPage'))
const StudentHelperAiPage = lazy(() => import('@/pages/student/HelperAiPage'))
const StudentDashboardPage = lazy(() => import('@/pages/student/DashboardPage'))
const StudentProfilePage = lazy(() => import('@/pages/student/ProfilePage'))
const StudentAllRolesPage = lazy(() => import('@/pages/student/AllRolesPage'))

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-svh bg-background" />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path={ROUTES.public.home} element={<LandingPage />} />
              <Route path={ROUTES.public.login} element={<LoginPage />} />
              <Route
                path={ROUTES.public.register}
                element={<RegisterPage />}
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
            </Route>

            <Route
              path="*"
              element={<Navigate to={ROUTES.public.home} replace />}
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
