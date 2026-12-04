import { useState } from 'react'

import { SignupForm } from '@/components/signup-form'
import { AuthSplitLayout } from '@/features/auth/AuthSplitLayout'

export default function RegisterPage() {
  const [isOtpStep, setIsOtpStep] = useState(false)

  return (
    <AuthSplitLayout
      coverAlt="Skill-Track registration cover"
      centered={isOtpStep}
    >
      <SignupForm onStepChange={(step) => setIsOtpStep(step === 'otp')} />
    </AuthSplitLayout>
  )
}
