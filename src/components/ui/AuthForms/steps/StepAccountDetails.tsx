"use client";

import { useState } from "react";
import styles from "../AuthForms.module.css";

export interface AccountDetailsData {
  username: string;
  firstName: string;
  lastName: string;
  password: string;
}

interface Props {
  isSubmitting: boolean;
  onValidationError: (message: string) => void;
  onSubmit: (data: AccountDetailsData) => Promise<void>;
}

export function StepAccountDetails({ isSubmitting, onValidationError, onSubmit }: Props) {
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      onValidationError("Паролі не співпадають");
      return;
    }

    await onSubmit({
      username: username.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      password,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 className={styles.title}>Дані профілю</h2>
      <p className={styles.subtitle}>Завершіть налаштування вашого акаунту</p>

      <div className={styles.inputGroup}>
        <label htmlFor="reg-username">Юзернейм</label>
        <input
          id="reg-username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          minLength={3}
          autoFocus
          required
        />
      </div>

      <div className={styles.row}>
        <div className={styles.inputGroup}>
          <label htmlFor="reg-firstname">
            Ім&apos;я <span className={styles.optional}>(необов&apos;язково)</span>
          </label>
          <input
            id="reg-firstname"
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            autoComplete="given-name"
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="reg-lastname">
            Прізвище <span className={styles.optional}>(необов&apos;язково)</span>
          </label>
          <input
            id="reg-lastname"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            autoComplete="family-name"
          />
        </div>
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="reg-password">Пароль</label>
        <input
          id="reg-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          minLength={6}
          required
        />
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="reg-confirm">Підтвердження паролю</label>
        <input
          id="reg-confirm"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
      </div>

      <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
        {isSubmitting ? "Створення акаунту..." : "Завершити реєстрацію"}
      </button>
    </form>
  );
}
