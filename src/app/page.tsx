import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase-server'
import Link from 'next/link'

export default async function Home() {
  console.log('[HOME] Page loading')
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  console.log('[HOME] Auth check:', {
    hasUser: !!user,
    userId: user?.id,
    userEmail: user?.email,
    authError: authError?.message
  })

  if (user) {
    console.log('[HOME] User found, checking onboarding status')
    const { data: onboarding, error } = await supabase
      .from('onboarding')
      .select('onboarding_completed')
      .eq('user_id', user.id)
      .maybeSingle()

    console.log('[HOME] Onboarding query result:', {
      hasOnboarding: !!onboarding,
      isCompleted: onboarding?.onboarding_completed,
      error: error?.message
    })

    // If onboarding exists and is completed, go to dashboard
    // Otherwise (no onboarding or not completed), go to onboarding
    if (onboarding?.onboarding_completed) {
      console.log('[HOME] Onboarding completed, redirecting to /dashboard')
      redirect('/dashboard')
    } else {
      console.log('[HOME] Onboarding not completed, redirecting to /onboarding')
      redirect('/onboarding')
    }
  } else {
    console.log('[HOME] No user, showing home page')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-accent-50">
      <div className="text-center space-y-8 p-8">
        <h1 className="text-5xl font-bold text-gray-900">
          Welcome to <span className="text-primary-600">Anthill Capital</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Your trusted investment platform. Get started by creating an account or signing in.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/signup"
            className="px-8 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="px-8 py-3 bg-white text-primary-600 border-2 border-primary-600 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  )
}

