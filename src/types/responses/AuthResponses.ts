import { Session } from "@/types/Session";
import { TwoFactorConfig } from "@/types/TwoFactorConfig";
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
}

export interface UpdateTwoFactorConfigInput {
  isEnabled: boolean;
  method: string;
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
