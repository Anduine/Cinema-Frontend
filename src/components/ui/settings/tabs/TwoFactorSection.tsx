"use client";

import { useState } from "react";
import { TwoFactorConfig, TwoFactorMethod } from "@/types";
import type { TwoFactorSetup } from "@/hooks/useTwoFactorSetup";
import styles from "../Settings.module.css";

export interface TwoFactorSectionProps {
  twoFactorConfig: TwoFactorConfig | null; // null — стан не вдалося завантажити
  twoFactorSetup: TwoFactorSetup;
  email: string;
  secondsLeft: number;
  canResend: boolean;
  isSaving: boolean;
  onStartTwoFactor: (method: TwoFactorMethod, action: "enable" | "disable") => void;
  onSubmitTwoFactorPassword: (password: string) => Promise<void>;
  onSubmitTwoFactorCode: (code: string) => Promise<void>;
  onCancelTwoFactor: () => void;
}

const METHODS: { method: TwoFactorMethod; title: string; description: string }[] = [
  {
    method: "email",
    title: "Код на пошту",
    description: "Підтвердження входу одноразовим кодом на вашу електронну пошту",
  },
  {
    method: "telegram",
    title: "Код у Telegram",
    description: "Підтвердження входу одноразовим кодом від нашого бота",
  },
];

export function TwoFactorSection({
  twoFactorConfig,
  twoFactorSetup: setup,
  email,
  secondsLeft,
  canResend,
  isSaving,
  onStartTwoFactor,
  onSubmitTwoFactorPassword,
  onSubmitTwoFactorCode,
  onCancelTwoFactor,
}: TwoFactorSectionProps) {
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  const activeMethod = twoFactorConfig?.isEnabled ? twoFactorConfig.method : null;

  const handleToggle = (method: TwoFactorMethod) => {
    setPassword("");
    setCode("");
    onStartTwoFactor(method, activeMethod === method ? "disable" : "enable");
  };

  const handlePasswordSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    await onSubmitTwoFactorPassword(password);
    setPassword("");
  };

  const handleCodeSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    await onSubmitTwoFactorCode(code);
    setCode("");
  };

  // Новий код потребує пароля, тому повертаємося на крок назад
  const handleRequestAgain = (method: TwoFactorMethod) => {
    setCode("");
    onStartTwoFactor(method, "enable");
  };

  const cancelButton = (
    <button type="button" className={styles.secondaryBtn} disabled={isSaving} onClick={onCancelTwoFactor}>
      Скасувати
    </button>
  );

  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>Двофакторна автентифікація (2FA)</h3>
      <p className={styles.cardDescription}>
        {twoFactorConfig === null
          ? "Не вдалося завантажити стан 2FA. Оновіть сторінку."
          : "Додатковий захист входу до вашого акаунту. Одночасно діє лише один спосіб."}
      </p>

      {METHODS.map(({ method, title, description }) => (
        <div key={method} className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h4>{title}</h4>
            <p>
              {method === "telegram" && activeMethod === "telegram" && twoFactorConfig?.telegramUsername
                ? `Підключено акаунт: @${twoFactorConfig.telegramUsername}`
                : description}
            </p>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              aria-label={title}
              checked={activeMethod === method}
              disabled={isSaving || twoFactorConfig === null || setup.step !== "idle"}
              onChange={() => handleToggle(method)}
            />
            <span className={styles.slider} />
          </label>
        </div>
      ))}

      {setup.step === "password" && (
        <form onSubmit={handlePasswordSubmit} className={styles.codeForm}>
          <div className={styles.inputGroup}>
            <label htmlFor="sec-2fa-password">
              {setup.action === "disable"
                ? "Введіть пароль, щоб вимкнути двофакторну автентифікацію"
                : "Введіть пароль, щоб продовжити"}
            </label>
            <input
              id="sec-2fa-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              autoFocus
              required
            />
          </div>

          <div className={styles.codeActions}>
            <button type="submit" className={styles.primaryBtn} disabled={isSaving || !password}>
              {setup.action === "disable" ? "Вимкнути" : "Продовжити"}
            </button>
            {cancelButton}
          </div>
        </form>
      )}

      {setup.step === "telegram" && (
        <div className={styles.codeForm}>
          <p className={styles.setupHint} role="status">
            Відкрийте бота та натисніть Start. Він надішле код, який потрібно ввести тут. Посилання діє 10 хвилин.
          </p>

          <div className={styles.codeActions}>
            <a href={setup.url} target="_blank" rel="noopener noreferrer" className={styles.primaryBtn}>
              Відкрити Telegram
            </a>
            {cancelButton}
          </div>
        </div>
      )}

      {setup.step === "code" && (
        <form onSubmit={handleCodeSubmit} className={styles.codeForm}>
          <div className={styles.inputGroup}>
            <label htmlFor="sec-2fa-code">
              {setup.method === "telegram" ? (
                "Введіть 6-значний код, який надіслав бот у Telegram"
              ) : (
                <>
                  Введіть 6-значний код, надісланий на <strong>{email}</strong>
                </>
              )}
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
              disabled={isSaving || (setup.method === "email" && !canResend)}
              onClick={() => handleRequestAgain(setup.method)}
            >
              {setup.method === "telegram"
                ? "Отримати нове посилання"
                : canResend
                  ? "Надіслати код ще раз"
                  : `Повторно через ${secondsLeft} с`}
            </button>
            {cancelButton}
          </div>
        </form>
      )}
    </div>
  );
}
