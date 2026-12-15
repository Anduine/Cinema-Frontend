import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const api = axios.create({
  baseURL: API_URL,
  timeout: 5000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // спроба повторити цей запит
    if (error.response?.status === 401 && !originalRequest._isRetry) {
      originalRequest._isRetry = true;

      try {
        console.log("Отримано 401. Робимо refresh токенів...");
        await axios.post(
          "/v1/auth/refresh",
          {},
          {
            baseURL: "/api",
            withCredentials: true,
          },
        );

        console.log("Токени успішно оновлено. Повторюємо оригінальний запит.");
        return api.request(originalRequest);
      } catch (refreshError) {
        console.log("Refresh токен також недійсний. Юзер розлогінений.");
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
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
