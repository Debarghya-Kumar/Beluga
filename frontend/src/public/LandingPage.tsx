import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { ROUTES } from '@/routes/route-registry'

export default function LandingPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Beluga</h1>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link to={ROUTES.public.login} className={buttonVariants()}>
          Login
        </Link>
        <Link
          to={ROUTES.public.register}
          className={buttonVariants({ variant: 'outline' })}
        >
          Register
        </Link>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Link
          to={ROUTES.student.dashboard}
          className={buttonVariants({ variant: 'secondary', size: 'sm' })}
        >
          Student Dashboard
        </Link>
        <Link
          to={ROUTES.provider.dashboard}
          className={buttonVariants({ variant: 'secondary', size: 'sm' })}
        >
          Provider Dashboard
        </Link>
        <Link
          to={ROUTES.admin.dashboard}
          className={buttonVariants({ variant: 'secondary', size: 'sm' })}
        >
          Admin Dashboard
        </Link>
      </div>
    </main>
  )
}
