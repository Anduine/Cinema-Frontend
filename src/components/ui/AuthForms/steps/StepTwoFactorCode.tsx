"use client";

import { useState } from "react";
import { TwoFactorMethod } from "@/types";
import styles from "../AuthForms.module.css";

interface Props {
  method: TwoFactorMethod;
  email: string;
  sessionId: string;
  secondsLeft: number;
  canResend: boolean;
  isSubmitting: boolean;
  onVerify: (sessionId: string, code: string) => Promise<void>;
  onResend: (sessionId: string) => Promise<void>;
  onBack: () => void;
}

export function StepTwoFactorCode({
  method,
  email,
  sessionId,
  secondsLeft,
  canResend,
  isSubmitting,
  onVerify,
  onResend,
  onBack,
}: Props) {
  const [code, setCode] = useState("");

  const handleCodeChange = (value: string) => {
    const sanitized = value.replace(/\D/g, "").slice(0, 6);
    setCode(sanitized);
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (code.length < 6) return;
    await onVerify(sessionId, code);
  };

  const handleResend = async () => {
    if (!canResend) return;
    await onResend(sessionId);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 className={styles.title}>Двофакторна аутентифікація</h2>
      <p className={styles.subtitle}>
        {method === "telegram" ? (
          "Бот надіслав вам у Telegram 6-значний код для входу."
        ) : (
          <>
            На пошту <strong>{email}</strong> надіслано 6-значний код для входу.
          </>
        )}
      </p>

      <div className={styles.inputGroup}>
        <label htmlFor="login-2fa-code">Код підтвердження</label>
        <input
          id="login-2fa-code"
          type="text"
          inputMode="numeric"
          placeholder="000000"
          className={styles.codeInput}
          value={code}
          onChange={(e) => handleCodeChange(e.target.value)}
          autoComplete="one-time-code"
          autoFocus
          required
        />
      </div>

      <button type="submit" className={styles.submitBtn} disabled={isSubmitting || code.length < 6}>
        {isSubmitting ? "Перевірка..." : "Підтвердити код"}
      </button>

      <div className={styles.actionsRow}>
        <button type="button" className={styles.textBtn} onClick={onBack} disabled={isSubmitting}>
          Назад
        </button>

        <button type="button" className={styles.textBtn} onClick={handleResend} disabled={!canResend || isSubmitting}>
          {canResend ? "Надіслати код ще раз" : `Повторно через ${secondsLeft} с`}
        </button>
      </div>
    </form>
  );
}
