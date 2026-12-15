"use client";

import { useState } from "react";
import styles from "../Settings.module.css";

export interface TwoFactorSectionProps {
  isTwoFactorEnabled: boolean | null; // null — стан не вдалося завантажити
  isTwoFactorPending: boolean;
  email: string;
  secondsLeft: number;
  canResend: boolean;
  isSaving: boolean;
  onRequestTwoFactor: () => Promise<void>;
  onVerifyTwoFactor: (code: string) => Promise<void>;
  onCancelTwoFactor: () => void;
  onDisableTwoFactor: () => Promise<void>;
}

export function TwoFactorSection({
  isTwoFactorEnabled,
  isTwoFactorPending,
  email,
  secondsLeft,
  canResend,
  isSaving,
  onRequestTwoFactor,
  onVerifyTwoFactor,
  onCancelTwoFactor,
  onDisableTwoFactor,
}: TwoFactorSectionProps) {
  const [code, setCode] = useState("");

  const handleToggle = async () => {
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

  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>Двофакторна автентифікація (2FA)</h3>
      <p className={styles.cardDescription}>Додатковий захист входу до вашого акаунту</p>

      <div className={styles.settingRow}>
        <div className={styles.settingInfo}>
          <h4>Код підтвердження на пошту</h4>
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
            onChange={handleToggle}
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
    </div>
  );
}
