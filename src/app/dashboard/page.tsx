import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase-server'
import DashboardContent from '@/components/Dashboard/DashboardContent'

export default async function DashboardPage() {
  console.log('[DASHBOARD] Page loading')
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  console.log('[DASHBOARD] Auth check:', {
    hasUser: !!user,
    userId: user?.id,
    userEmail: user?.email,
    authError: authError?.message
  })

  if (!user) {
    console.log('[DASHBOARD] No user, redirecting to /login')
    redirect('/login')
  }

  // Fetch profile
  console.log('[DASHBOARD] Fetching profile for user:', user.id)
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  console.log('[DASHBOARD] Profile query result:', {
    hasProfile: !!profile,
    profileName: profile?.full_name,
    profileRole: profile?.role,
    error: profileError?.message
  })

  // If profile doesn't exist, redirect to onboarding
  if (profileError || !profile) {
    console.log('[DASHBOARD] Profile missing or error, redirecting to /onboarding')
    redirect('/onboarding')
  }

  // Fetch onboarding data
  console.log('[DASHBOARD] Fetching onboarding data for user:', user.id)
  const { data: onboarding, error: onboardingError } = await supabase
    .from('onboarding')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle()

  console.log('[DASHBOARD] Onboarding query result:', {
    hasOnboarding: !!onboarding,
    isCompleted: onboarding?.onboarding_completed,
    riskLevel: onboarding?.risk_level,
    error: onboardingError?.message
  })

  // Check if onboarding is completed
  if (!onboarding?.onboarding_completed) {
    console.log('[DASHBOARD] Onboarding not completed, redirecting to /onboarding')
    redirect('/onboarding')
  }

  // Fetch user's transactions
  console.log('[DASHBOARD] Fetching transactions for user:', user.id)
  const { data: transactions, error: transactionsError } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  console.log('[DASHBOARD] Transactions query result:', {
    transactionCount: transactions?.length || 0,
    error: transactionsError?.message
  })

  const userTransactions = transactions || []

  console.log('[DASHBOARD] All checks passed, rendering dashboard')

  async function handleSignOut() {
    'use server'
    const supabaseServer = await createClient()
    await supabaseServer.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-primary-600">Anthill Capital</h1>
            <form action={handleSignOut}>
              <button
                type="submit"
                className="px-4 py-2 text-gray-700 hover:text-primary-600 font-medium"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardContent
          initialTransactions={userTransactions}
          profile={profile!}
          onboarding={onboarding}
          userId={user.id}
        />
      </div>
    </div>
  )
}

