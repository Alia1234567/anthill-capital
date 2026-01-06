import { Onboarding } from '@/types/database'

export default function ProfileProgress({ onboarding }: { onboarding: Onboarding | null }) {
  const calculateProgress = () => {
    if (!onboarding) return 0
    let completed = 0
    const total = 5

    if (onboarding.phone) completed++
    if (onboarding.dob) completed++
    if (onboarding.risk_level) completed++
    if (onboarding.investment_goal) completed++
    if (onboarding.kyc_completed) completed++

    return Math.round((completed / total) * 100)
  }

  const progress = calculateProgress()

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-4">Profile Completion</h3>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Progress</span>
          <span className="font-semibold text-gray-900">{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-primary-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        {onboarding?.onboarding_completed && (
          <p className="text-sm text-green-600 font-semibold mt-2">✓ Onboarding Complete</p>
        )}
      </div>
    </div>
  )
}

