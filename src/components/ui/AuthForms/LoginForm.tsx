"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { login, verifyTwoFactor } from "@/services/auth.service";
import { useResendTimer } from "@/hooks/useResendTimer";
import { StepTwoFactorCode } from "./steps/StepTwoFactorCode";
import styles from "./AuthForms.module.css";

type LoginStep = 1 | 2;

interface Props {
  nextPath: string;
}

export default function LoginForm({ nextPath }: Props) {
  const [step, setStep] = useState<LoginStep>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFaSessionId, setTwoFaSessionId] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const { secondsLeft, canResend, startTimer } = useResendTimer(300); // 5 хвилин TTL сесії 2FA

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    const res = await login({ email, password });
    setIsSubmitting(false);

    if (!res) {
      setError("Неправильний email або пароль");
      return;
    }

    // Двофакторна аутентифікація увімкнута — переходимо до введення коду.
    if (res.requiresTwoFA && res.twoFaSessionId) {
      setTwoFaSessionId(res.twoFaSessionId);
      startTimer(res.ttlSeconds || 300);
      setStep(2);
      return;
    }

    // Успішний вхід без 2FA — токени вже установлені в куки бекендом.
    if (res.user) {
      setUser(res.user);
      router.push(nextPath);
    }
  };

  const handleResendCode = async () => {
    if (!canResend || !twoFaSessionId) return;
    // Повторна відправка коду — бекенд ініціює новий 2FA-код через сесію.
    // Для простоти повторюємо вхід (оновлюємо код у сесії), оскільки endpoints
    // повторної відправки для логіну не prevedeno. Можна додати окремий ендпоінт.
    setError("Функція повторної відправки коду при вході додається окремо.");
  };

  const handleVerifyCode = async (sessionId: string, code: string) => {
    setIsSubmitting(true);
    setError("");

    const res = await verifyTwoFactor({ sessionId, code });
    setIsSubmitting(false);

    if (!res) {
      setError("Невірний або прострочений код");
      return;
    }

    setUser(res.user);
    router.push(nextPath);
  };

  const handleBack = () => {
    setError("");
    setStep(1);
  };

  return (
    <div className={styles.container}>
      <div className={styles.form}>
        <div className={styles.stepper} aria-hidden="true">
          {[1, 2].map((item) => (
            <div
              key={item}
              className={`${styles.stepBar} ${
                item === step ? styles.stepBarActive : ""
              } ${item < step ? styles.stepBarCompleted : ""}`}
            />
          ))}
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {step === 1 && (
          <form onSubmit={handleSubmit}>
            <h2 className={styles.title}>Вхід в акаунт</h2>

            <div className={styles.inputGroup}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                autoFocus
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="password">Пароль</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? "Зачекайте..." : "Увійти"}
            </button>

            <p className={styles.footerText}>
              Немає акаунту? <Link href="/register">Зареєструватися</Link>
            </p>
          </form>
        )}

        {step === 2 && (
          <StepTwoFactorCode
            email={email}
            sessionId={twoFaSessionId}
            secondsLeft={secondsLeft}
            canResend={canResend}
            isSubmitting={isSubmitting}
            onVerify={handleVerifyCode}
            onResend={handleResendCode}
            onBack={handleBack}
          />
        )}
      </div>
    </div>
  );
}
