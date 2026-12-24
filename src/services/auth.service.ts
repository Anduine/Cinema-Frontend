import { UserResponse } from "@/types/responses";
import api, { extractApiError, ServiceResult } from "./api";
import {
  SendVerificationCodeResponse,
  VerifyRegistrationCodeResponse,
  LoginResult,
  UpdateTwoFactorConfigInput,
  VerifyTwoFactorSetupInput,
  TwoFactorConfigResponse,
  UpdateTwoFactorConfigResponse,
  ResendTwoFactorResponse,
  TelegramLink,
  TwoFactorSetupStatus,
} from "@/types/responses/AuthResponses";

export async function login(formData: { email: string; password: string }): Promise<ServiceResult<LoginResult>> {
  try {
    const res = await api.post<LoginResult>("/v1/auth/login", formData);
    return { ok: true, data: res.data };
  } catch (err) {
    console.error("Помилка при логіні в акаунт:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося увійти. Спробуйте ще раз") };
  }
}

export async function logout(): Promise<boolean> {
  try {
    await api.post(
      "/v1/auth/logout",
      {},
      {
        withCredentials: true,
      },
    );
    return true;
  } catch (err) {
    console.error("Помилка при виході з акаунту:", err);
    return false;
  }
}

export async function getMe(): Promise<UserResponse | null> {
  try {
    const res = await api.get<UserResponse>("/v1/auth/me", {
      withCredentials: true,
    });
    return res.data;
  } catch (err) {
    console.error("Помилка при отриманні даних про користувача:", err);
    return null;
  }
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<ServiceResult> {
  try {
    await api.post("/v1/auth/password-change", { currentPassword, newPassword });
    return { ok: true };
  } catch (err) {
    console.error("Помилка зміни паролю:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося змінити пароль") };
  }
}

export async function completeRegistration(formData: any): Promise<any | null> {
  try {
    const res = await api.post("/v1/auth/register", formData);
    return res.data;
  } catch (err) {
    console.error("Помилка при створенні акаунту:", err);
    return null;
  }
}

export async function verifyTwoFactor(formData: {
  sessionId: string;
  code: string;
}): Promise<ServiceResult<{ user: any; tokens: { accessToken: string; refreshToken: string } }>> {
  try {
    const res = await api.post<{
      message: string;
      user: any;
      tokens: { accessToken: string; refreshToken: string };
    }>("/v1/auth/verify-2fa", formData);
    return { ok: true, data: res.data };
  } catch (err) {
    console.error("Помилка при перевірці коду двофакторної аутентифікації:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося перевірити код") };
  }
}

export async function resendTwoFactorCode(sessionId: string): Promise<ServiceResult<ResendTwoFactorResponse>> {
  try {
    const res = await api.post<ResendTwoFactorResponse>("/v1/auth/2fa/resend", { sessionId });
    return { ok: true, data: res.data };
  } catch (err) {
    console.error("Помилка при повторній відправці коду:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося надіслати код") };
  }
}

export async function initTelegramTwoFactor(password: string): Promise<ServiceResult<TelegramLink>> {
  try {
    const res = await api.post<{ message: string; data: TelegramLink }>("/v1/auth/2fa/telegram/init", { password });
    return { ok: true, data: res.data.data };
  } catch (err) {
    console.error("Помилка при створенні посилання на Telegram:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося створити посилання на Telegram") };
  }
}

export async function getTwoFactorSetupStatus(): Promise<ServiceResult<TwoFactorSetupStatus>> {
  try {
    const res = await api.get<{ message: string; data: TwoFactorSetupStatus }>("/v1/auth/2fa/status");
    return { ok: true, data: res.data.data };
  } catch (err) {
    console.error("Помилка при перевірці прив'язки Telegram:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося перевірити стан прив'язки") };
  }
}

export async function sendVerificationCode(email: string): Promise<SendVerificationCodeResponse | null> {
  try {
    const res = await api.post("/v1/auth/register/send-code", { email });
    return res.data;
  } catch (err) {
    console.error("Помилка при запиті коду верифікації:", err);
    return null;
  }
}

export async function verifyRegistrationCode(email: string, code: string): Promise<VerifyRegistrationCodeResponse | null> {
  try {
    const res = await api.post("/v1/auth/register/verify-code", { email, code });
    return res.data;
  } catch (err) {
    console.error("Помилка при верифікації реєстрації:", err);
    return null;
  }
}

export async function updateTwoFactorConfig(
  input: UpdateTwoFactorConfigInput,
): Promise<ServiceResult<UpdateTwoFactorConfigResponse>> {
  try {
    const res = await api.post<UpdateTwoFactorConfigResponse>("/v1/auth/2fa/config", input, {
      withCredentials: true,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    console.error("Помилка при оновленні двофакторної аутентифікації:", err);
    return { ok: false, error: extractApiError(err, "Помилка при оновленні двофакторної аутентифікації") };
  }
}

export async function verifyTwoFactorSetup(input: VerifyTwoFactorSetupInput): Promise<ServiceResult<TwoFactorConfigResponse>> {
  try {
    const res = await api.post<TwoFactorConfigResponse>("/v1/auth/2fa/verify-setup", input, {
      withCredentials: true,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    console.error("Помилка при підтвердженні налаштувань двофакторної аутентифікації:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося підтвердити код") };
  }
}

export async function revokeSession(sessionId: string): Promise<ServiceResult> {
  try {
    await api.delete(`/v1/auth/sessions/${sessionId}`);
    return { ok: true };
  } catch (err) {
    console.error("Помилка при завершенні сесії:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося завершити сесію") };
  }
}

export async function revokeAllSessions(): Promise<ServiceResult> {
  try {
    await api.post("/v1/auth/sessions/revoke-all", {});
    return { ok: true };
  } catch (err) {
    console.error("Помилка при завершенні інших сесій:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося завершити інші сесії") };
  }
}
