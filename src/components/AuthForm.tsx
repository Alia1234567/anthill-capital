'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

interface AuthFormProps {
  mode: 'login' | 'signup'
}

export default function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('[AUTH] Form submitted', { mode, email })
    setLoading(true)
    setError(null)

    try {
      if (mode === 'signup') {
        console.log('[AUTH] Starting signup process')
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        })

        console.log('[AUTH] Signup response', { 
          hasUser: !!data.user, 
          userId: data.user?.id, 
          error: error?.message 
        })

        if (error) throw error

        if (data.user) {
          console.log('[AUTH] Signup successful, redirecting to /onboarding')
          // Use window.location for full page reload to ensure session is set
          window.location.href = '/onboarding'
        }
      } else {
        console.log('[AUTH] Starting login process')
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        console.log('[AUTH] Login response', { 
          hasSession: !!data.session, 
          userId: data.session?.user?.id,
          sessionExpires: data.session?.expires_at,
          error: error?.message 
        })

        if (error) {
          console.error('[AUTH] Login error:', error)
          throw error
        }

        if (data.session) {
          console.log('[AUTH] Login successful, session created')
          console.log('[AUTH] Session details:', {
            userId: data.session.user.id,
            email: data.session.user.email,
            expiresAt: new Date(data.session.expires_at! * 1000).toISOString()
          })
          
          // Get current session to verify
          const { data: sessionData } = await supabase.auth.getSession()
          console.log('[AUTH] Verified session after login:', {
            hasSession: !!sessionData.session,
            userId: sessionData.session?.user?.id
          })
          
          // Small delay to ensure session is fully established
          await new Promise(resolve => setTimeout(resolve, 200))
          console.log('[AUTH] Redirecting to / (home page)')
          // Force a hard redirect to home - middleware will handle routing
          window.location.replace('/')
        } else {
          console.error('[AUTH] No session in login response!')
        }
      }
    } catch (err: any) {
      console.error('[AUTH] Error occurred:', err)
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {mode === 'signup' && (
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
            Full Name
          </label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="John Doe"
          />
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="••••••••"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Loading...' : mode === 'signup' ? 'Sign Up' : 'Sign In'}
      </button>
    </form>
  )
}

