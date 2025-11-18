import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function authMiddleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Define CMS routes (routes under (cms) group)
  // Protect all routes starting with /admin/*
  const isCmsRoute = pathname.startsWith('/admin')
  
  // If not a CMS route, allow access without authentication
  if (!isCmsRoute) {
    return NextResponse.next()
  }
  
  // Check for NextAuth session token in cookies
  // NextAuth uses 'next-auth.session-token' (or '__Secure-next-auth.session-token' in production)
  const sessionToken = 
    request.cookies.get('next-auth.session-token')?.value ||
    request.cookies.get('__Secure-next-auth.session-token')?.value
  
  const isLoginPage = pathname === '/admin/login'
  
  // If user has session token
  if (sessionToken) {
    // If trying to access /admin/login, redirect to /admin/
    if (isLoginPage) {
      return NextResponse.redirect(new URL('/admin/', request.url))
    }
    // Allow access to all other /admin routes
    return NextResponse.next()
  }
  
  // If user doesn't have session token
  if (!sessionToken) {
    // If trying to access /admin/login, allow it
    if (isLoginPage) {
      return NextResponse.next()
    }
    // Redirect to /admin/login for all other /admin routes
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }
  
  return NextResponse.next()
}


