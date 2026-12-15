"use client";

import { useState } from "react";
import { SessionsSection, SessionsSectionProps } from "./SessionsSection";
import { TwoFactorSection, TwoFactorSectionProps } from "./TwoFactorSection";
import styles from "../Settings.module.css";

interface Props extends TwoFactorSectionProps, SessionsSectionProps {
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  onError: (message: string) => void;
}

export function SecurityTab({
  isSaving,
  onChangePassword,
  onError,
  sessions,
  onRevokeSession,
  onRevokeAllSessions,
  ...twoFactorProps
}: Props) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      onError("Нові паролі не співпадають");
      return;
    }

    const ok = await onChangePassword(currentPassword, newPassword);
    if (ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <>
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Зміна паролю</h3>
        <p className={styles.cardDescription}>Використовуйте надійний пароль мінімум з 6 символів</p>

        <form onSubmit={handlePasswordSubmit}>
          <div className={styles.inputGroup}>
            <label htmlFor="sec-current-pass">Поточний пароль</label>
            <input
              id="sec-current-pass"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <div className={styles.row}>
            <div className={styles.inputGroup}>
              <label htmlFor="sec-new-pass">Новий пароль</label>
              <input
                id="sec-new-pass"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="sec-confirm-pass">Підтвердження нового паролю</label>
              <input
                id="sec-confirm-pass"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <button type="submit" className={styles.primaryBtn} disabled={isSaving}>
            Оновити пароль
          </button>
        </form>
      </div>

      <TwoFactorSection isSaving={isSaving} {...twoFactorProps} />

      <SessionsSection
        sessions={sessions}
        isSaving={isSaving}
        onRevokeSession={onRevokeSession}
        onRevokeAllSessions={onRevokeAllSessions}
      />
    </>
  );
}
