import { useState } from 'react'

import { LoginForm } from '@/components/login-form'
import { AuthSplitLayout } from '@/features/auth/AuthSplitLayout'

export default function LoginPage() {
  const [isOtpStep, setIsOtpStep] = useState(false)

  return (
    <AuthSplitLayout coverAlt="Skill-Track login cover" centered={isOtpStep}>
      <LoginForm onStepChange={(step) => setIsOtpStep(step === 'otp')} />
    </AuthSplitLayout>
  )
}
