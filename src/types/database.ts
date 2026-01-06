export type Profile = {
  id: string
  full_name: string | null
  role: 'investor' | 'intern' | 'admin'
  created_at: string
}

export type Onboarding = {
  id: string
  user_id: string
  phone: string | null
  dob: string | null
  risk_level: 'low' | 'medium' | 'high' | null
  investment_goal: string | null
  kyc_completed: boolean
  onboarding_completed: boolean
  created_at: string
  updated_at: string
}

export type Transaction = {
  id: string
  user_id: string
  type: 'investment' | 'deposit' | 'withdrawal'
  amount: number
  status: 'pending' | 'completed' | 'failed'
  description: string | null
  created_at: string
  updated_at: string
}

