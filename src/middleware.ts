import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// Use the edge-safe config — no DB, no bcrypt — so middleware runs on Edge.
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const isLanding = nextUrl.pathname === '/';
  const isAuthPage =
    nextUrl.pathname.startsWith('/sign-in') || nextUrl.pathname.startsWith('/sign-up');
  const isAuthApi = nextUrl.pathname.startsWith('/api/auth');

  if (isLanding) {
    if (isLoggedIn) return Response.redirect(new URL('/dashboard', nextUrl));
    return;
  }
  if (isAuthPage) {
    if (isLoggedIn) return Response.redirect(new URL('/dashboard', nextUrl));
    return;
  }
  if (isAuthApi) return;

  if (!isLoggedIn) {
    const url = new URL('/sign-in', nextUrl);
    url.searchParams.set('callbackUrl', nextUrl.pathname);
    return Response.redirect(url);
  }
});

export const config = {
  matcher: ['/((?!_next|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
