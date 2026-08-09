import { NextResponse } from 'next/server';

export function middleware(request) {
  // Ambil token dari cookies
  const authToken = request.cookies.get('auth_token')?.value;
  const isLoginPage = request.nextUrl.pathname.startsWith('/login');

  // Jika tidak ada token dan BUKAN di halaman login -> tendang ke login
  if (!authToken && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Jika sudah ada token tapi mencoba buka halaman login -> tendang ke app
  if (authToken && isLoginPage) {
    return NextResponse.redirect(new URL('/print-label', request.url));
  }

  // RBAC: Block operator from /setelan
  const userRole = request.cookies.get('user_role')?.value;
  const isSettingsPage = request.nextUrl.pathname.startsWith('/setelan');
  if (authToken && userRole === 'operator' && isSettingsPage) {
    return NextResponse.redirect(new URL('/print-label', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Jalankan middleware ini di semua halaman KECUALI file statis/gambar Next.js
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
