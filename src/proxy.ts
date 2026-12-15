import { NextRequest, NextResponse } from "next/server";
import { getLoginURL, isProtectedPath } from "@/config/auth.config";

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";
const EXPIRY_BUFFER_SECONDS = 30;
const REFRESH_TIMEOUT_MS = 5000;

// Оновлює протермінований access токен до рендера, щоб серверні компоненти одразу отримали дійсний
export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (accessToken && !isExpiring(accessToken)) return NextResponse.next();
  if (!refreshToken) return continueAsGuest(request);

  const refreshResponse = await requestRefresh(request, refreshToken);

  // Тимчасовий збій: refresh токен лишається в запиті, тож сторінка покаже помилку, а не форму входу
  if (!refreshResponse || (!refreshResponse.ok && refreshResponse.status !== 401)) {
    return NextResponse.next();
  }

  const setCookies = refreshResponse.headers.getSetCookie();

  if (refreshResponse.status === 401) return continueAsGuest(request, setCookies);

  // Нові токени потрібні і поточному рендеру, і браузеру
  for (const cookie of setCookies) {
    const [pair] = cookie.split(";", 1);
    const separator = pair.indexOf("=");
    const name = pair.slice(0, separator).trim();
    const value = pair.slice(separator + 1).trim();
    if (value) request.cookies.set(name, value);
  }

  return withCookies(NextResponse.next({ request: { headers: request.headers } }), setCookies);
}

function continueAsGuest(request: NextRequest, setCookies: string[] = []) {
  const { pathname, searchParams } = request.nextUrl;

  if (isProtectedPath(pathname)) {
    const params = new URLSearchParams(searchParams);
    params.delete("_rsc"); // службовий параметр клієнтської навігації Next.js
    const query = params.toString();
    const next = query ? `${pathname}?${query}` : pathname;

    return withCookies(NextResponse.redirect(new URL(getLoginURL(next), request.url)), setCookies);
  }

  request.cookies.delete(ACCESS_COOKIE);
  request.cookies.delete(REFRESH_COOKIE);

  return withCookies(NextResponse.next({ request: { headers: request.headers } }), setCookies);
}

function withCookies(response: NextResponse, setCookies: string[]) {
  setCookies.forEach((cookie) => response.headers.append("set-cookie", cookie));
  return response;
}

async function requestRefresh(request: NextRequest, refreshToken: string): Promise<Response | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

  // Без цього бекенд записав би в сесію IP сервера Next.js, а не користувача
  const forwardedFor = request.headers.get("x-forwarded-for");

  try {
    return await fetch(`${apiUrl}/v1/auth/refresh`, {
      method: "POST",
      headers: {
        Cookie: `${REFRESH_COOKIE}=${refreshToken}`,
        "User-Agent": request.headers.get("user-agent") ?? "",
        ...(forwardedFor && { "X-Forwarded-For": forwardedFor }),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
    });
  } catch (error) {
    console.error("Помилка при оновленні токенів:", error);
    return null;
  }
}

// Підпис тут не перевіряється: це робить бекенд, а нам потрібен лише термін дії
function isExpiring(token: string): boolean {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return typeof payload.exp !== "number" || payload.exp - Date.now() / 1000 < EXPIRY_BUFFER_SECONDS;
  } catch {
    return true;
  }
}

export const config = {
  matcher: [
    {
      source:
        "/((?!api/|_next/static|_next/image|.*\\.(?:ico|svg|png|jpg|jpeg|gif|webp|woff|woff2|txt|xml|webmanifest)$).*)",
      // prefetch не повинен витрачати refresh токен
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
