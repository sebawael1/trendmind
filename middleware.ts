import { NextResponse, type NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from '@/i18n/routing';
import { createServerClient } from '@supabase/ssr';

const nextIntlMiddleware = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  // 1. Run next-intl middleware to get the base response
  let response = nextIntlMiddleware(request);

  // 2. Create the Supabase client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          // Update response
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // 3. Refresh session and get the current user
  const { data: { user } } = await supabase.auth.getUser();

  // 4. Route protection logic
  const pathname = request.nextUrl.pathname;

  const pathParts = pathname.split('/').filter(Boolean);
  const locale = pathParts[0];
  const subPath = pathParts.slice(1).join('/');

  const isValidLocale = routing.locales.includes(locale as any);
  const targetSubPath = isValidLocale ? subPath : pathname.replace(/^\//, '');

  const isProtectedRoute = targetSubPath.startsWith('home');
  const isLoginRoute = targetSubPath.startsWith('login');

  if (isProtectedRoute && !user) {
    const redirectLocale = isValidLocale ? locale : routing.defaultLocale;
    const url = new URL(`/${redirectLocale}/login`, request.url);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url);
  }

  if (isLoginRoute && user) {
    const redirectLocale = isValidLocale ? locale : routing.defaultLocale;
    const url = new URL(`/${redirectLocale}/categorySelector`, request.url);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
