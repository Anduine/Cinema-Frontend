import { useCallback, useEffect, useState } from "react";
import { ServiceResult } from "@/services/api";
import {
  getTwoFactorSetupStatus,
  initTelegramTwoFactor,
  updateTwoFactorConfig,
  verifyTwoFactorSetup,
} from "@/services/auth.service";
import { NotificationType } from "@/contexts/NotificationsContext";
import { useResendTimer } from "@/hooks/useResendTimer";
import { TwoFactorConfig, TwoFactorMethod } from "@/types";

const STATUS_POLL_INTERVAL = 2500;
const EMAIL_RESEND_SECONDS = 30; // відповідає паузі між кодами на бекенді

export type TwoFactorSetup =
  | { step: "idle" }
  | { step: "password"; action: "enable" | "disable"; method: TwoFactorMethod }
  | { step: "telegram"; url: string } // чекаємо на Start у боті
  | { step: "code"; method: TwoFactorMethod };

type ExecuteAction = <T>(
  action: () => Promise<ServiceResult<T>>,
  successMessage: string,
  successType?: NotificationType,
) => Promise<ServiceResult<T>>;

export function useTwoFactorSetup(
  initialConfig: TwoFactorConfig | null,
  executeAction: ExecuteAction,
  onError: (message: string) => void,
) {
  const [config, setConfig] = useState(initialConfig);
  const [setup, setSetup] = useState<TwoFactorSetup>({ step: "idle" });
  const { secondsLeft, canResend, startTimer } = useResendTimer(EMAIL_RESEND_SECONDS);

  const isWaitingForTelegram = setup.step === "telegram";

  useEffect(() => {
    if (!isWaitingForTelegram) return;

    let isActive = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const poll = async () => {
      const res = await getTwoFactorSetupStatus();
      if (!isActive) return;

      if (res.data?.status === "code_sent") {
        setSetup({ step: "code", method: "telegram" });
        return;
      }
      if (res.data?.status === "none") {
        setSetup({ step: "idle" });
        onError("Не вдалося підключити Telegram. Перевірте повідомлення бота або отримайте нове посилання");
        return;
      }
      // Тимчасова помилка мережі не перериває очікування
      timeoutId = setTimeout(poll, STATUS_POLL_INTERVAL);
    };

    timeoutId = setTimeout(poll, STATUS_POLL_INTERVAL);

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
    // onError навмисно поза залежностями: нова функція не має перезапускати опитування
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWaitingForTelegram]);

  const start = (method: TwoFactorMethod, action: "enable" | "disable") => {
    setSetup({ step: "password", action, method });
  };

  const cancel = useCallback(() => setSetup({ step: "idle" }), []);

  const submitPassword = async (password: string) => {
    if (setup.step !== "password") return;

    if (setup.action === "disable") {
      const res = await executeAction(
        () => updateTwoFactorConfig({ isEnabled: false, method: setup.method, password }),
        "Двофакторну автентифікацію вимкнено",
      );
      if (res.ok) {
        if (res.data?.data) setConfig(res.data.data);
        setSetup({ step: "idle" });
      }
      return;
    }

    if (setup.method === "telegram") {
      const res = await executeAction(
        () => initTelegramTwoFactor(password),
        "Відкрийте бота та натисніть Start",
        "info",
      );
      if (res.ok && res.data) setSetup({ step: "telegram", url: res.data.url });
      return;
    }

    const res = await executeAction(
      () => updateTwoFactorConfig({ isEnabled: true, method: "email", password }),
      "Код підтвердження надіслано на вашу пошту",
      "info",
    );
    if (res.ok) {
      setSetup({ step: "code", method: "email" });
      startTimer();
    }
  };

  const submitCode = async (code: string) => {
    const res = await executeAction(() => verifyTwoFactorSetup({ code }), "Двофакторну автентифікацію увімкнено");
    if (res.ok && res.data) {
      setConfig(res.data.data);
      setSetup({ step: "idle" });
    }
  };

  return { config, setup, secondsLeft, canResend, start, cancel, submitPassword, submitCode };
}
