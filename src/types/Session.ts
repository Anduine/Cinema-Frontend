export interface Session {
  id: string;
  userAgent: string;
  clientIp: string;
  lastActiveAt: string;
  isCurrent: boolean;
}
