'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Transaction, Profile, Onboarding } from '@/types/database'
import WelcomeCard from './WelcomeCard'
import InvestmentSummary from './InvestmentSummary'
import RecentActivity from './RecentActivity'
import ProfileProgress from './ProfileProgress'
import AddTransactionButton from './AddTransactionButton'

interface DashboardContentProps {
  initialTransactions: Transaction[]
  profile: Profile
  onboarding: Onboarding | null
  userId: string
}

export default function DashboardContent({
  initialTransactions,
  profile,
  onboarding,
  userId,
}: DashboardContentProps) {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [isLoading, setIsLoading] = useState(false)

  // Function to refresh transactions
  const refreshTransactions = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (!error && data) {
        setTransactions(data)
      }
    } catch (err) {
      console.error('[DASHBOARD] Error refreshing transactions:', err)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  // Set up real-time subscription for automatic updates
  useEffect(() => {
    const channel = supabase
      .channel('transactions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('[DASHBOARD] Transaction change detected:', payload)
          refreshTransactions()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId, refreshTransactions])

  const handleTransactionAdded = () => {
    // Immediately refresh transactions when a new one is added
    refreshTransactions()
  }

  return (
    <>
      <div className="mb-6">
        <WelcomeCard profile={profile} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <InvestmentSummary
            transactions={transactions}
            riskLevel={onboarding?.risk_level || null}
          />
        </div>
        <div>
          <ProfileProgress onboarding={onboarding} />
        </div>
      </div>

      <div className="mt-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
          <AddTransactionButton userId={userId} onTransactionAdded={handleTransactionAdded} />
        </div>
        <RecentActivity transactions={transactions} />
      </div>
    </>
  )
}

