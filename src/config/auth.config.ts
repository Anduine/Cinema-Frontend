import { PAGES } from "./pages.config";

const PROTECTED_PATHS = ["/profile", "/settings", "/admin"];

export const isProtectedPath = (pathname: string) =>
  PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

export const getLoginURL = (next: string) => `${PAGES.LOGIN}?next=${encodeURIComponent(next)}`;

// Лише внутрішні адреси: інакше ?next= перетворюється на open redirect
export const getSafeNextPath = (next: unknown, fallback = "/"): string => {
  if (typeof next !== "string" || !next.startsWith("/")) return fallback;

  try {
    const base = "http://internal.invalid";
    const url = new URL(next, base); // розпізнає і "//site.com", і "/\site.com"
    return url.origin === base ? `${url.pathname}${url.search}${url.hash}` : fallback;
  } catch {
    return fallback;
  }
};
