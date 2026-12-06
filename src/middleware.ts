import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isSupportedLocale } from "./i18n/config";

const PUBLIC_FILE_RE = /\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|glb|gltf|pdf|css|js|woff2?)$/i;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/uploads/") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    PUBLIC_FILE_RE.test(pathname)
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  if (firstSegment && isSupportedLocale(firstSegment)) {
    const response = NextResponse.next();
    response.cookies.set("vn_locale", firstSegment, {
      path: "/",
      maxAge: 60 * 60 * 24 * 180,
      sameSite: "lax",
    });
    return response;
  }

  const cookieLocale = request.cookies.get("vn_locale")?.value;
  let targetLocale = DEFAULT_LOCALE;
  if (cookieLocale && isSupportedLocale(cookieLocale)) {
    targetLocale = cookieLocale;
  } else {
    const acceptLang = request.headers.get("accept-language") || "";
    if (acceptLang.includes("mr")) targetLocale = "mr";
    else if (acceptLang.includes("hi")) targetLocale = "hi";
  }

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = pathname === "/" ? `/${targetLocale}` : `/${targetLocale}${pathname}`;
  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
