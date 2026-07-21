import { NextResponse } from 'next/server';

export default async function proxy(req) {
  const token = req.cookies.get('token')?.value;
  const url = req.nextUrl.clone();
  const pathname = url.pathname;

  const protectedRoutes = [
    '/cart',
    '/orders',
    '/wishlist',
    '/profile',
    '/dashboard'
  ];

  const isProtectedRoute = protectedRoutes.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  );

  const isAuthRoute = pathname === '/login' || pathname === '/register';

  if (isProtectedRoute && !token) {
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && token) {
    url.pathname = '/';
    
    // Attempt to decode role for better redirect (store goes to dashboard)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload?.role === 'store') {
        url.pathname = '/dashboard';
      }
    } catch (e) {
      // ignore decoding errors
    }
    
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// Routes proxy should not run on (static assets, api etc.)
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$|favicon.ico).*)'],
};
