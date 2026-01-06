import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Server-side Supabase client for use in Server Components and Server Actions
// Uses cookies() from next/headers which is compatible with Node.js runtime
// This works correctly on Render's Node.js runtime environment
export async function createClient() {
  console.log('[SUPABASE SERVER] Creating server client')
  const cookieStore = await cookies()
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  
  console.log('[SUPABASE SERVER] Environment check:', {
    hasUrl: !!supabaseUrl,
    hasKey: !!supabaseAnonKey
  })

  const client = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          const value = cookieStore.get(name)?.value
          if (name.includes('auth') || name.includes('supabase')) {
            console.log(`[SUPABASE SERVER] Cookie get: ${name}`, value ? 'exists' : 'missing')
          }
          return value
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options })
          } catch (error) {
            // The `set` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options })
          } catch (error) {
            // The `delete` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
  
  console.log('[SUPABASE SERVER] Server client created successfully')
  return client
}

