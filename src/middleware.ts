import { NextResponse, type NextRequest } from "next/server";
import { DEF, LANGS } from "@/lib/i18n";

/** The default language has no prefix (rewritten to /<def>/… internally); a second language lives under /<lang>/…;
 *  /<def>/… redirects to the clean URL. */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  for (const l of LANGS.slice(1)) if (pathname === `/${l}` || pathname.startsWith(`/${l}/`)) return NextResponse.next();
  if (pathname === `/${DEF}` || pathname.startsWith(`/${DEF}/`)) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(DEF.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }
  const url = req.nextUrl.clone();
  url.pathname = `/${DEF}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!api|_next|images|video|brand|icon|apple-icon|opengraph-image|robots.txt|sitemap.xml|favicon.ico).*)"],
};
