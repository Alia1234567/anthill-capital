'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function OnboardingForm({ userId }: { userId: string }) {
  const [phone, setPhone] = useState('')
  const [dob, setDob] = useState('')
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high'>('medium')
  const [investmentGoal, setInvestmentGoal] = useState('')
  const [kycCompleted, setKycCompleted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('[ONBOARDING FORM] Form submitted', {
      userId,
      phone,
      dob,
      riskLevel,
      hasInvestmentGoal: !!investmentGoal,
      kycCompleted
    })
    setLoading(true)
    setError(null)

    try {
      console.log('[ONBOARDING FORM] Upserting onboarding data')
      const { data, error } = await supabase
        .from('onboarding')
        .upsert({
          user_id: userId,
          phone,
          dob,
          risk_level: riskLevel,
          investment_goal: investmentGoal,
          kyc_completed: kycCompleted,
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        })
        .select()

      console.log('[ONBOARDING FORM] Upsert result:', {
        hasData: !!data,
        dataLength: data?.length,
        error: error?.message
      })

      if (error) throw error

      console.log('[ONBOARDING FORM] Onboarding saved successfully, redirecting to /dashboard')
      // Use window.location for full page reload to ensure session is set
      window.location.href = '/dashboard'
    } catch (err: any) {
      console.error('[ONBOARDING FORM] Error saving onboarding:', err)
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
          Phone Number
        </label>
        <input
          id="phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="+1 (555) 123-4567"
        />
      </div>

      <div>
        <label htmlFor="dob" className="block text-sm font-medium text-gray-700 mb-2">
          Date of Birth
        </label>
        <input
          id="dob"
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Risk Appetite
        </label>
        <div className="space-y-2">
          {(['low', 'medium', 'high'] as const).map((level) => (
            <label key={level} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="riskLevel"
                value={level}
                checked={riskLevel === level}
                onChange={(e) => setRiskLevel(e.target.value as 'low' | 'medium' | 'high')}
                className="w-4 h-4 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-gray-700 capitalize">{level}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="investmentGoal" className="block text-sm font-medium text-gray-700 mb-2">
          Investment Goal
        </label>
        <textarea
          id="investmentGoal"
          value={investmentGoal}
          onChange={(e) => setInvestmentGoal(e.target.value)}
          required
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Describe your investment goals..."
        />
      </div>

      <div className="flex items-center space-x-2">
        <input
          id="kyc"
          type="checkbox"
          checked={kycCompleted}
          onChange={(e) => setKycCompleted(e.target.checked)}
          className="w-4 h-4 text-primary-600 focus:ring-primary-500 rounded"
        />
        <label htmlFor="kyc" className="text-sm text-gray-700 cursor-pointer">
          I confirm that I have completed KYC verification (mock)
        </label>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !kycCompleted}
        className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Saving...' : 'Complete Onboarding'}
      </button>
    </form>
  )
}

