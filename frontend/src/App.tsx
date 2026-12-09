import { Suspense, lazy } from 'react'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { PublicLayout } from '@/layouts/PublicLayout'
import { ROUTES } from '@/routes/paths'

const LandingPage = lazy(() => import('@/public/LandingPage'))
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'))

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
