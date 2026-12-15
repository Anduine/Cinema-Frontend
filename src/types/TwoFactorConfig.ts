export interface TwoFactorConfig {
  userId: string;
  isEnabled: boolean;
  method: string;
  createdAt?: string;
  updatedAt?: string;
}
