"use client";

import { useState } from "react";
import styles from "../AuthForms.module.css";

interface Props {
  email: string;
  isSubmitting: boolean;
  secondsLeft: number;
  canResend: boolean;
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onChangeEmail: () => void;
}

export function StepVerifyCode({ email, isSubmitting, secondsLeft, canResend, onVerify, onResend, onChangeEmail }: Props) {
  const [code, setCode] = useState("");

  const handleCodeChange = (value: string) => {
    const sanitized = value.replace(/\D/g, "").slice(0, 6);
    setCode(sanitized);
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (code.length < 6) return;
    await onVerify(code);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 className={styles.title}>Підтвердження пошти</h2>
      <p className={styles.subtitle}>
        6-значний код надіслано на <strong>{email}</strong>
      </p>

      <div className={styles.inputGroup}>
        <label htmlFor="reg-code">Код підтвердження</label>
        <input
          id="reg-code"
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
        {isSubmitting ? "Перевірка..." : "Підтвердити"}
      </button>

      <div className={styles.actionsRow}>
        <button type="button" className={styles.textBtn} onClick={onChangeEmail} disabled={isSubmitting}>
          Змінити пошту
        </button>

        <button type="button" className={styles.textBtn} onClick={onResend} disabled={!canResend || isSubmitting}>
          {canResend ? "Надіслати код ще раз" : `Повторно через ${secondsLeft} с`}
        </button>
      </div>
    </form>
  );
}
