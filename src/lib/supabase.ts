import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

console.log('[SUPABASE CLIENT] Initializing browser client', {
  hasUrl: !!supabaseUrl,
  hasKey: !!supabaseAnonKey,
  urlLength: supabaseUrl?.length,
  keyLength: supabaseAnonKey?.length
})

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[SUPABASE CLIENT] Missing environment variables!')
  throw new Error('Missing Supabase environment variables')
}

// Use browser client from SSR package for proper cookie sync
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)
console.log('[SUPABASE CLIENT] Browser client created successfully')

