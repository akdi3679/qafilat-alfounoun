import { NextRequest, NextResponse } from "next/server";

const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);
const WEBHOOKS = ["/api/webhooks/"];
const hits = new Map<string, { n: number; reset: number }>();

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/") {
    const lang = (req.headers.get("accept-language") ?? "").toLowerCase();
    return NextResponse.redirect(new URL(lang.includes("ar") ? "/ar" : "/fr", req.url));
  }

  if (!SAFE.has(req.method) && !WEBHOOKS.some((p) => pathname.startsWith(p))) {
    const site = req.headers.get("sec-fetch-site");
    const origin = req.headers.get("origin");
    const ok = site ? site === "same-origin" : origin === req.nextUrl.origin;
    if (!ok) return new NextResponse(null, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset <= now) {
    hits.set(ip, { n: 1, reset: now + 60_000 });
  } else {
    entry.n += 1;
    if (entry.n > 200) {
      return new NextResponse(null, { status: 429, headers: { "Retry-After": "60" } });
    }
  }

  const res = NextResponse.next();
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Strict-Transport-Security", "max-age=300");
  return res;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};