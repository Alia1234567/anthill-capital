import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase-server'
import OnboardingForm from '@/components/OnboardingForm'

export default async function OnboardingPage() {
  console.log('[ONBOARDING] Page loading')
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  console.log('[ONBOARDING] Auth check:', {
    hasUser: !!user,
    userId: user?.id,
    userEmail: user?.email,
    authError: authError?.message
  })

  if (!user) {
    console.log('[ONBOARDING] No user, redirecting to /login')
    redirect('/login')
  }

  // Check if already completed
  console.log('[ONBOARDING] Checking if onboarding already completed for user:', user.id)
  const { data: onboarding, error: onboardingError } = await supabase
    .from('onboarding')
    .select('onboarding_completed')
    .eq('user_id', user.id)
    .maybeSingle()

  console.log('[ONBOARDING] Onboarding status check:', {
    hasOnboarding: !!onboarding,
    isCompleted: onboarding?.onboarding_completed,
    error: onboardingError?.message
  })

  if (onboarding?.onboarding_completed) {
    console.log('[ONBOARDING] Already completed, redirecting to /dashboard')
    redirect('/dashboard')
  }

  console.log('[ONBOARDING] Rendering onboarding form')

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50 p-4">
      <div className="max-w-2xl mx-auto pt-12">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h1>
            <p className="text-gray-600">Help us personalize your investment experience</p>
          </div>

          <OnboardingForm userId={user.id} />
        </div>
      </div>
    </div>
  )
}

