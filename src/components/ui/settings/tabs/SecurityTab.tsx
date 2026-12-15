"use client";

import { useState } from "react";
import styles from "../Settings.module.css";

interface Props {
  isTwoFactorEnabled: boolean | null; // null — стан не вдалося завантажити
  isTwoFactorPending: boolean;
  email: string;
  secondsLeft: number;
  canResend: boolean;
  isSaving: boolean;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  onRequestTwoFactor: () => Promise<void>;
  onVerifyTwoFactor: (code: string) => Promise<void>;
  onCancelTwoFactor: () => void;
  onDisableTwoFactor: () => Promise<void>;
  onRevokeAllSessions: () => Promise<void>;
}

export function SecurityTab({
  isTwoFactorEnabled,
  isTwoFactorPending,
  email,
  secondsLeft,
  canResend,
  isSaving,
  onChangePassword,
  onRequestTwoFactor,
  onVerifyTwoFactor,
  onCancelTwoFactor,
  onDisableTwoFactor,
  onRevokeAllSessions,
}: Props) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState("");
  const [code, setCode] = useState("");

  const handleTwoFactorToggle = async () => {
    if (isTwoFactorEnabled) {
      await onDisableTwoFactor();
    } else if (isTwoFactorPending) {
      onCancelTwoFactor();
    } else {
      setCode("");
      await onRequestTwoFactor();
    }
  };

  const handleCodeSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    await onVerifyTwoFactor(code);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");

    if (newPassword !== confirmPassword) {
      setLocalError("Нові паролі не співпадають");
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

        {localError && (
          <div className={styles.alertError} style={{ marginBottom: 16 }}>
            {localError}
          </div>
        )}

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

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Захист акаунту та сесії</h3>
        <p className={styles.cardDescription}>Додатковий захист входу та керування активними пристроями</p>

        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h4>Двофакторна автентифікація (2FA)</h4>
            <p>
              {isTwoFactorEnabled === null
                ? "Не вдалося завантажити стан 2FA. Оновіть сторінку."
                : "Підтвердження входу одноразовим кодом на вашу електронну пошту"}
            </p>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              aria-label="Двофакторна автентифікація"
              checked={isTwoFactorEnabled || isTwoFactorPending}
              disabled={isSaving || isTwoFactorEnabled === null}
              onChange={handleTwoFactorToggle}
            />
            <span className={styles.slider} />
          </label>
        </div>

        {isTwoFactorPending && (
          <form onSubmit={handleCodeSubmit} className={styles.codeForm}>
            <div className={styles.inputGroup}>
              <label htmlFor="sec-2fa-code">
                Введіть 6-значний код, надісланий на <strong>{email}</strong>
              </label>
              <input
                id="sec-2fa-code"
                type="text"
                inputMode="numeric"
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                autoComplete="one-time-code"
                autoFocus
                required
              />
            </div>

            <div className={styles.codeActions}>
              <button type="submit" className={styles.primaryBtn} disabled={isSaving || code.length < 6}>
                Підтвердити
              </button>
              <button
                type="button"
                className={styles.secondaryBtn}
                disabled={isSaving || !canResend}
                onClick={onRequestTwoFactor}
              >
                {canResend ? "Надіслати код ще раз" : `Повторно через ${secondsLeft} с`}
              </button>
              <button type="button" className={styles.secondaryBtn} disabled={isSaving} onClick={onCancelTwoFactor}>
                Скасувати
              </button>
            </div>
          </form>
        )}

        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h4>Активні сесії</h4>
            <p>Завершити всі сеанси на інших пристроях, крім поточного браузера</p>
          </div>
          <button type="button" className={styles.dangerBtn} disabled={isSaving} onClick={onRevokeAllSessions}>
            Вийти з усіх пристроїв
          </button>
        </div>
      </div>
    </>
  );
}
