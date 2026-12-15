import { Session } from "@/types";
import { getDeviceName } from "@/utils/parseUserAgent";
import styles from "../Settings.module.css";

export interface SessionsSectionProps {
  sessions: Session[] | null; // null — не вдалося завантажити
  isSaving: boolean;
  onRevokeSession: (sessionId: string) => Promise<void>;
  onRevokeAllSessions: () => Promise<void>;
}

const formatLastActive = (date: string) =>
  new Date(date).toLocaleString("uk-UA", { dateStyle: "medium", timeStyle: "short" });

export function SessionsSection({ sessions, isSaving, onRevokeSession, onRevokeAllSessions }: SessionsSectionProps) {
  const hasOtherSessions = sessions === null || sessions.some((session) => !session.isCurrent);

  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>Активні сесії</h3>
      <p className={styles.cardDescription}>Пристрої та браузери, на яких виконано вхід до вашого акаунту</p>

      {sessions === null ? (
        <p className={styles.sessionsEmpty}>Не вдалося завантажити список сесій. Оновіть сторінку.</p>
      ) : sessions.length === 0 ? (
        <p className={styles.sessionsEmpty}>Активних сесій не знайдено</p>
      ) : (
        <ul className={styles.sessionList}>
          {sessions.map((session) => (
            <li key={session.id} className={styles.settingRow}>
              <div className={styles.settingInfo}>
                <h4 title={session.userAgent}>{getDeviceName(session.userAgent)}</h4>
                <p>
                  {session.clientIp && `IP: ${session.clientIp} · `}
                  Остання активність: {formatLastActive(session.lastActiveAt)}
                </p>
              </div>
              {session.isCurrent ? (
                <span className={styles.currentBadge}>Поточна сесія</span>
              ) : (
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  aria-label={`Завершити сесію: ${getDeviceName(session.userAgent)}`}
                  disabled={isSaving}
                  onClick={() => onRevokeSession(session.id)}
                >
                  Завершити
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className={styles.dangerBtn}
        disabled={isSaving || !hasOtherSessions}
        onClick={onRevokeAllSessions}
      >
        Завершити всі інші сесії
      </button>
    </div>
  );
}
