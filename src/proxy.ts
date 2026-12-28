import { NextResponse, type NextRequest } from 'next/server';

// Textos legales: el banner de cookies los enlaza y deben leerse sin sesión
const LEGAL_PATHS = ['/privacidad', '/terminos'];

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/login') || pathname.startsWith('/donate') || pathname.startsWith('/api/') || pathname.startsWith('/_next/') || LEGAL_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  try {
    // Development: allow localhost without real auth
    if (process.env.NODE_ENV === 'development' && request.nextUrl.hostname === 'localhost') {
      return NextResponse.next();
    }

    const response = await fetch(`${request.nextUrl.origin}/api/auth/get-session`, {
      headers: {
        cookie: request.headers.get("cookie") || "",
      },
    });

    const data = await response.json().catch(() => null);

    if (!data || !data.session) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  } catch (e) {
    console.error("Proxy auth check error:", e);
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sw\\.js|workbox-.*|manifest\\.json|robots\\.txt|sitemap\\.xml|\\.well-known/.*|icons/.*|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
