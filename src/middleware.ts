import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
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
          return request.cookies.get(name)?.value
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

  const { data: { user } } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  const matches = (route: string) => pathname === route || pathname.startsWith(route + '/')

  function redirect(path: string) {
    const result = NextResponse.redirect(new URL(path, request.url))
    response.cookies.getAll().forEach(cookie => result.cookies.set(cookie))
    return result
  }

  // Public routes that don't require auth
  const publicRoutes = ['/login', '/signup', '/forgot-password', '/book', '/portal']
  const isPublicRoute = publicRoutes.some(matches)

  // API routes are handled separately
  if (pathname.startsWith('/api')) {
    return response
  }

  // Redirect to login if not authenticated and trying to access protected route
  if (!user && !isPublicRoute) {
    return redirect('/login')
  }

  if (user && (!isPublicRoute || pathname === '/login' || pathname === '/signup')) {
    const { data: employee, error } = await supabase
      .from('employees')
      .select('id, is_active')
      .eq('id', user.id)
      .maybeSingle()

    const activeEmployee = !error && employee?.is_active === true

    if (pathname === '/login' || pathname === '/signup') {
      if (activeEmployee) return redirect('/')
      return response
    }

    if (!activeEmployee) {
      return redirect('/login?error=no-access')
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
