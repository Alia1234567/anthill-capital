import { Profile } from '@/types/database'

export default function WelcomeCard({ profile }: { profile: Profile }) {
  return (
    <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl p-6 text-white">
      <h2 className="text-2xl font-bold mb-2">
        Welcome back, {profile.full_name || 'Investor'}! 👋
      </h2>
      <p className="text-primary-100">
        You're logged in as <span className="font-semibold capitalize">{profile.role}</span>
      </p>
    </div>
  )
}

