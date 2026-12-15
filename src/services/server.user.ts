import { cookies } from "next/headers";
import { PreferencesResponse, UserProfileResponse } from "@/types/responses";
import { SessionsResponse, TwoFactorConfigResponse } from "@/types/responses/AuthResponses";

export interface ServerResult<T> {
  status: "ok" | "unauthorized" | "notFound" | "error";
  data?: T; // лише для status: "ok"
}

// Серверні компоненти не мають cookie браузера
async function fetchWithCookies<T>(path: string, errorText: string): Promise<ServerResult<T>> {
  const cookieStore = await cookies();

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

    const res = await fetch(`${apiUrl}${path}`, {
      method: "GET",
      headers: {
        Cookie: cookieStore.toString(),
      },
      cache: "no-store",
    });

    if (res.status === 401) {
      // proxy.ts прибирає недійсний refresh токен із запиту. Якщо він досі тут,
      // сесія може бути живою, просто оновити її зараз не вдалося.
      return { status: cookieStore.has("refresh_token") ? "error" : "unauthorized" };
    }
    if (res.status === 404) return { status: "notFound" };
    if (!res.ok) {
      console.error(errorText, res.status);
      return { status: "error" };
    }

    return { status: "ok", data: await res.json() };
  } catch (error) {
    console.error(errorText, error);
    return { status: "error" };
  }
}

export async function getMyProfileServer(): Promise<ServerResult<UserProfileResponse>> {
  return fetchWithCookies("/v1/interaction/my-profile/", "Помилка серверного запиту профілю:");
}

export async function getProfileServer(username: string): Promise<ServerResult<UserProfileResponse>> {
  return fetchWithCookies(`/v1/interaction/users/${username}/profile`, "Помилка серверного запиту профілю користувача:");
}

export async function getPreferencesServer(): Promise<ServerResult<PreferencesResponse>> {
  return fetchWithCookies("/v1/interaction/preferences/", "Помилка серверного запиту налаштувань:");
}

export async function getTwoFactorConfigServer(): Promise<ServerResult<TwoFactorConfigResponse>> {
  return fetchWithCookies("/v1/auth/2fa/config", "Помилка серверного запиту налаштувань 2FA:");
}

export async function getSessionsServer(): Promise<ServerResult<SessionsResponse>> {
  return fetchWithCookies("/v1/auth/sessions", "Помилка серверного запиту сесій:");
}
