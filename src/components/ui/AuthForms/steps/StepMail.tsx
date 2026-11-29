"use client";

import { useState } from "react";
import styles from "../AuthForms.module.css";

interface Props {
  initialEmail: string;
  isSubmitting: boolean;
  onSubmit: (email: string) => Promise<void>;
}

export function StepEmail({ initialEmail, isSubmitting, onSubmit }: Props) {
  const [email, setEmail] = useState(initialEmail);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit(email.trim());
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 className={styles.title}>Реєстрація</h2>
      <p className={styles.subtitle}>Введіть вашу електронну пошту. Вам надійде код підтвердження.</p>

      <div className={styles.inputGroup}>
        <label htmlFor="reg-email">Email</label>
        <input
          id="reg-email"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          autoFocus
          required
        />
      </div>

      <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
        {isSubmitting ? "Відправка коду..." : "Продовжити"}
      </button>
    </form>
  );
}
