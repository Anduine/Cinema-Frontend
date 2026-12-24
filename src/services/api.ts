import axios, { InternalAxiosRequestConfig } from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const api = axios.create({
  baseURL: API_URL,
  timeout: 5000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// 401 від цих запитів — не протермінований access токен, а відповідь по суті
const NO_REFRESH_PATHS = [
  "/v1/auth/login",
  "/v1/auth/verify-2fa",
  "/v1/auth/2fa/resend",
  "/v1/auth/register",
  "/v1/auth/refresh",
];

interface TimedRequestConfig extends InternalAxiosRequestConfig {
  _sentAt?: number;
}

let onSessionExpired: (() => void) | null = null;

// Викликається, коли бекенд підтвердив, що сесії більше немає
export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler;
}

let refreshPromise: Promise<void> | null = null;
let lastRefreshedAt = 0;

// Усі запити, що одночасно отримали 401, чекають на один спільний refresh
function refreshOnce(): Promise<void> {
  refreshPromise ??= axios
    .post("/v1/auth/refresh", {}, { baseURL: "/api", withCredentials: true, timeout: 5000 })
    .then(() => {
      lastRefreshedAt = Date.now();
    })
    .catch((err) => {
      // Мережева помилка чи 5xx не означають, що сесія завершена
      if (axios.isAxiosError(err) && err.response?.status === 401) onSessionExpired?.();
      throw err;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

api.interceptors.request.use((config) => {
  (config as TimedRequestConfig)._sentAt = Date.now();
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const canRefresh =
      typeof window !== "undefined" && // на сервері токен оновлює proxy.ts
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._isRetry &&
      !NO_REFRESH_PATHS.some((path) => originalRequest.url?.startsWith(path));

    if (!canRefresh) return Promise.reject(error);

    originalRequest._isRetry = true;

    // Якщо токен оновили, поки запит був у дорозі, достатньо його повторити
    if (originalRequest._sentAt > lastRefreshedAt) await refreshOnce();

    return api.request(originalRequest);
  },
);

export interface ServiceResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
}

// helper
export function extractApiError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "response" in err) {
    const response = (err as { response?: { data?: { message?: string; error?: string } } }).response;
    return response?.data?.message || response?.data?.error || fallback;
  }
  return fallback;
}

export default api;
