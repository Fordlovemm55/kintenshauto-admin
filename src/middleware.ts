import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // getSession() reads the cookie locally and only calls the refresh endpoint
  // when the access token is actually expired (~hourly). Server components
  // still call getUser() through requireAdmin() for the real auth check, so
  // skipping the network round-trip here is safe.
  await supabase.auth.getSession();
  return response;
}

export const config = {
  matcher: [
    // Only protected routes + login (for cookie refresh after sign-in).
    // Skip root /, _next, static assets, api — they don't need session refresh.
    '/users/:path*',
    '/sessions/:path*',
    '/versions/:path*',
    '/audit/:path*',
    '/login',
  ],
};
