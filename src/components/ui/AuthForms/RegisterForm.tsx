"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { sendVerificationCode, verifyRegistrationCode, completeRegistration } from "@/services/auth.service";
import { useResendTimer } from "@/hooks/useResendTimer";
import { StepEmail } from "./steps/StepMail";
import { StepVerifyCode } from "./steps/StepVerifyCode";
import { StepAccountDetails, AccountDetailsData } from "./steps/StepAccountDetails";
import styles from "./AuthForms.module.css";
import { PAGES } from "@/config/pages.config";

type RegisterStep = 1 | 2 | 3;

export default function RegisterForm() {
  const [step, setStep] = useState<RegisterStep>(1);
  const [email, setEmail] = useState("");
  const [registrationToken, setRegistrationToken] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const { secondsLeft, canResend, startTimer } = useResendTimer(60);

  const handleSendCode = async (targetEmail: string) => {
    setIsSubmitting(true);
    setError("");

    const resData = await sendVerificationCode(targetEmail);
    setIsSubmitting(false);

    if (!resData) {
      setError("Не вдалося надіслати код");
      return;
    }

    setEmail(targetEmail);
    startTimer(resData.ttlSeconds || 60);
    setStep(2);
  };

  const handleResendCode = async () => {
    if (!canResend) return;
    setIsSubmitting(true);
    setError("");

    const resData = await sendVerificationCode(email);
    setIsSubmitting(false);

    if (!resData) {
      setError("Помилка при повторній відправці");
      return;
    }

    startTimer(resData.ttlSeconds || 60);
  };

  const handleVerifyCode = async (code: string) => {
    setIsSubmitting(true);
    setError("");

    const resData = await verifyRegistrationCode(email, code);
    setIsSubmitting(false);

    if (!resData || resData.data?.registrationToken === "") {
      console.log("resData:", resData);
      setError("Невірний або прострочений код");
      return;
    }

    setRegistrationToken(resData.data.registrationToken);
    setStep(3);
  };

  const handleCompleteRegistration = async (details: AccountDetailsData) => {
    setIsSubmitting(true);
    setError("");

    const res = await completeRegistration({
      registrationToken,
      ...details,
    });

    setIsSubmitting(false);

    if (!res) {
      setError(res.message || "Помилка при створенні акаунту");
      return;
    }

    setUser(res.data);
    router.push(PAGES.HOME);
  };

  return (
    <div className={styles.container}>
      <div className={styles.form}>
        <div className={styles.stepper} aria-hidden="true">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className={`${styles.stepBar} ${
                item === step ? styles.stepBarActive : ""
              } ${item < step ? styles.stepBarCompleted : ""}`}
            />
          ))}
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {step === 1 && <StepEmail initialEmail={email} isSubmitting={isSubmitting} onSubmit={handleSendCode} />}

        {step === 2 && (
          <StepVerifyCode
            email={email}
            isSubmitting={isSubmitting}
            secondsLeft={secondsLeft}
            canResend={canResend}
            onVerify={handleVerifyCode}
            onResend={handleResendCode}
            onChangeEmail={() => {
              setError("");
              setStep(1);
            }}
          />
        )}

        {step === 3 && (
          <StepAccountDetails isSubmitting={isSubmitting} onValidationError={setError} onSubmit={handleCompleteRegistration} />
        )}

        <p className={styles.footerText}>
          Вже є акаунт? <Link href="/login">Увійти</Link>
        </p>
      </div>
    </div>
  );
}
