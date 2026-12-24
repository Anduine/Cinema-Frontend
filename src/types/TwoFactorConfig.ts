export type TwoFactorMethod = "email" | "telegram";

export interface TwoFactorConfig {
  userId: string;
  isEnabled: boolean;
  method: TwoFactorMethod;
  telegramUsername?: string;
  telegramLinkedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}
