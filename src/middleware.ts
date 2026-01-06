import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Explicitly set Node.js runtime for Render deployment compatibility
// Render uses Node.js runtime, not Edge runtime. This ensures middleware
// runs in a Node.js environment where all required APIs (cookies, database queries)
// are available. Edge runtime has limitations that can cause issues with
// Supabase SSR and database queries in middleware.
export const runtime = 'nodejs'

export async function middleware(request: NextRequest) {
  // Convert cookies to object for logging
  const cookiesObj: Record<string, string> = {}
  request.cookies.getAll().forEach(cookie => {
    cookiesObj[cookie.name] = cookie.value
  })
  
  console.log('[MIDDLEWARE] Request received:', {
    path: request.nextUrl.pathname,
    method: request.method,
    cookies: cookiesObj
  })

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          const value = request.cookies.get(name)?.value
          if (name.includes('auth') || name.includes('supabase')) {
            console.log(`[MIDDLEWARE] Cookie get: ${name}`, value ? 'exists' : 'missing')
          }
          return value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  console.log('[MIDDLEWARE] Auth check result:', {
    hasUser: !!user,
    userId: user?.id,
    userEmail: user?.email,
    authError: authError?.message
  })

  // Protect dashboard route
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    console.log('[MIDDLEWARE] Dashboard route check')
    if (!user) {
      console.log('[MIDDLEWARE] No user, redirecting to /login')
      return NextResponse.redirect(new URL('/login', request.url))
    }
    console.log('[MIDDLEWARE] User authenticated, allowing dashboard access')
  }

  // Protect onboarding route - redirect if already completed
  if (request.nextUrl.pathname.startsWith('/onboarding')) {
    console.log('[MIDDLEWARE] Onboarding route check')
    if (!user) {
      console.log('[MIDDLEWARE] No user, redirecting to /login')
      return NextResponse.redirect(new URL('/login', request.url))
    }
    
    // Check if onboarding is completed
    const { data: onboarding, error: onboardingError } = await supabase
      .from('onboarding')
      .select('onboarding_completed')
      .eq('user_id', user.id)
      .maybeSingle()

    console.log('[MIDDLEWARE] Onboarding query result:', {
      hasOnboarding: !!onboarding,
      isCompleted: onboarding?.onboarding_completed,
      error: onboardingError?.message
    })

    if (onboarding?.onboarding_completed) {
      console.log('[MIDDLEWARE] Onboarding completed, redirecting to /dashboard')
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    console.log('[MIDDLEWARE] Onboarding not completed, allowing access')
  }

  // Redirect authenticated users away from login/signup
  if ((request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup') && user) {
    console.log('[MIDDLEWARE] Authenticated user on login/signup page, checking onboarding')
    // Check onboarding status
    const { data: onboarding, error: onboardingError } = await supabase
      .from('onboarding')
      .select('onboarding_completed')
      .eq('user_id', user.id)
      .maybeSingle()

    console.log('[MIDDLEWARE] Onboarding status for redirect:', {
      hasOnboarding: !!onboarding,
      isCompleted: onboarding?.onboarding_completed,
      error: onboardingError?.message
    })

    if (onboarding?.onboarding_completed) {
      console.log('[MIDDLEWARE] Redirecting authenticated user to /dashboard')
      return NextResponse.redirect(new URL('/dashboard', request.url))
    } else {
      console.log('[MIDDLEWARE] Redirecting authenticated user to /onboarding')
      return NextResponse.redirect(new URL('/onboarding', request.url))
    }
  }

  // Redirect authenticated users from home page
  if (request.nextUrl.pathname === '/' && user) {
    console.log('[MIDDLEWARE] Authenticated user on home page, checking onboarding')
    // Check onboarding status
    const { data: onboarding, error: onboardingError } = await supabase
      .from('onboarding')
      .select('onboarding_completed')
      .eq('user_id', user.id)
      .maybeSingle()

    console.log('[MIDDLEWARE] Home page onboarding check:', {
      hasOnboarding: !!onboarding,
      isCompleted: onboarding?.onboarding_completed,
      error: onboardingError?.message
    })

    if (onboarding?.onboarding_completed) {
      console.log('[MIDDLEWARE] Redirecting from home to /dashboard')
      return NextResponse.redirect(new URL('/dashboard', request.url))
    } else {
      console.log('[MIDDLEWARE] Redirecting from home to /onboarding')
      return NextResponse.redirect(new URL('/onboarding', request.url))
    }
  }

  console.log('[MIDDLEWARE] No redirect needed, allowing request through')

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

