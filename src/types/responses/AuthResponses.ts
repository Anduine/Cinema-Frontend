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
