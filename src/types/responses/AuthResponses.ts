import { Session } from "@/types/Session";
import { TwoFactorConfig, TwoFactorMethod } from "@/types/TwoFactorConfig";
import { User } from "@/types/User";

export interface SendVerificationCodeResponse {
  message: string;
  ttlSeconds: number;
}

export interface VerifyRegistrationCodeResponse {
  message: string;
  data: {
    registrationToken: string;
  };
}

export interface LoginResult {
  user: User;
  tokens?: {
    accessToken: string;
    refreshToken: string;
  };
  requiresTwoFA: boolean;
  twoFaSessionId?: string;
  ttlSeconds?: number;
  twoFaMethod?: TwoFactorMethod;
  resendAfterSeconds?: number;
}

export interface ResendTwoFactorResponse {
  message: string;
  ttlSeconds: number;
  resendAfterSeconds: number;
}

export interface TelegramLink {
  url: string;
  ttlSeconds: number;
}

export interface TwoFactorSetupStatus {
  status: "none" | "waiting_start" | "code_sent";
}

export interface UpdateTwoFactorConfigInput {
  isEnabled: boolean;
  method: TwoFactorMethod;
  password: string;
}

export interface VerifyTwoFactorSetupInput {
  code: string;
}

export interface TwoFactorConfigResponse {
  message: string;
  data: TwoFactorConfig;
}

export interface SessionsResponse {
  message: string;
  data: Session[];
}

// При увімкненні 2FA бекенд надсилає код на пошту і замість data повертає requiresVerification
export interface UpdateTwoFactorConfigResponse {
  message: string;
  data?: TwoFactorConfig;
  requiresVerification?: boolean;
}
