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

export interface TwoFactorConfig {
  userId: string;
  isEnabled: boolean;
  method: string;
  createdAt?: string;
  updatedAt?: string;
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
