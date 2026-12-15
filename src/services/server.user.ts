import { cookies } from "next/headers";
import { PreferencesResponse, UserProfileResponse } from "@/types/responses";
import { TwoFactorConfigResponse } from "@/types/responses/AuthResponses";

// Серверні компоненти не мають cookie браузера
async function fetchWithCookies<T>(path: string, errorText: string): Promise<T | null> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

    const res = await fetch(`${apiUrl}${path}`, {
      method: "GET",
      headers: {
        Cookie: cookieHeader,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const data: T = await res.json();
    return data;
  } catch (error) {
    console.error(errorText, error);
    return null;
  }
}

export async function getMyProfileServer(): Promise<UserProfileResponse | null> {
  return fetchWithCookies("/v1/interaction/my-profile/", "Помилка серверного запиту профілю:");
}

export async function getPreferencesServer(): Promise<PreferencesResponse | null> {
  return fetchWithCookies("/v1/interaction/preferences/", "Помилка серверного запиту налаштувань:");
}

export async function getTwoFactorConfigServer(): Promise<TwoFactorConfigResponse | null> {
  return fetchWithCookies("/v1/auth/2fa/config", "Помилка серверного запиту налаштувань 2FA:");
}
