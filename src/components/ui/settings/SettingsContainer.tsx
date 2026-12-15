"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ServiceResult } from "@/services/api";
import { updateProfile, uploadAvatar, deleteAvatar } from "@/services/profile.service";
import { patchPreferences } from "@/services/preferences.service";
import {
  changePassword,
  updateTwoFactorConfig,
  verifyTwoFactorSetup,
  revokeAllSessions,
  revokeSession,
} from "@/services/auth.service";
import { GeneralTab, GeneralProfilePayload } from "./tabs/GeneralTab";
import { SecurityTab } from "./tabs/SecurityTab";
import { PreferencesTab } from "./tabs/PreferencesTab";
import { Session, TwoFactorConfig, UserPreferences, UserProfile } from "@/types";
import { NotificationType, useNotifications } from "@/contexts/NotificationsContext";
import { useResendTimer } from "@/hooks/useResendTimer";
import styles from "./Settings.module.css";

type SettingsTab = "general" | "security" | "preferences";

interface Props {
  profile: UserProfile;
  twoFactor: TwoFactorConfig | null; // null — не вдалося завантажити
  preferences: UserPreferences | null;
  sessions: Session[] | null;
}

export function SettingsContainer({ profile, twoFactor, preferences, sessions }: Props) {
  const router = useRouter();
  const { showNotify } = useNotifications();
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [isSaving, setIsSaving] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean | null>(twoFactor?.isEnabled ?? null);
  const [isTwoFactorPending, setIsTwoFactorPending] = useState(false);
  const [savedPreferences, setSavedPreferences] = useState(preferences);
  const [activeSessions, setActiveSessions] = useState(sessions);
  const { secondsLeft, canResend, startTimer } = useResendTimer(60);

  const executeAction = async <T,>(
    action: () => Promise<ServiceResult<T>>,
    successMessage: string,
    successType: NotificationType = "success",
  ): Promise<ServiceResult<T>> => {
    setIsSaving(true);

    const result = await action();
    setIsSaving(false);

    if (result.ok) {
      showNotify(successMessage, successType);
    } else {
      showNotify(result.error || "Сталася помилка", "error");
    }

    return result;
  };

  const handleSaveProfile = async (data: GeneralProfilePayload) => {
    const res = await executeAction(() => updateProfile(data), "Дані профілю успішно оновлено");
    if (res.ok) router.refresh();
  };

  const handleUploadAvatar = async (file: File) => {
    const res = await executeAction(() => uploadAvatar(file), "Аватар оновлено");
    if (res.ok) router.refresh();
    return res.ok;
  };

  const handleDeleteAvatar = async () => {
    const res = await executeAction(() => deleteAvatar(), "Аватар видалено");
    if (res.ok) router.refresh();
    return res.ok;
  };

  const handleChangePassword = async (currentPassword: string, newPassword: string) => {
    const res = await executeAction(() => changePassword(currentPassword, newPassword), "Пароль успішно змінено");
    return res.ok;
  };

  // Увімкнення двоетапне: спочатку код на пошту, потім його підтвердження
  const handleRequestTwoFactor = async () => {
    const res = await executeAction(
      () => updateTwoFactorConfig({ isEnabled: true, method: "email" }),
      "Код підтвердження надіслано на вашу пошту",
      "info",
    );
    if (res.ok) {
      setIsTwoFactorPending(true);
      startTimer();
    }
  };

  const handleVerifyTwoFactor = async (code: string) => {
    const res = await executeAction(() => verifyTwoFactorSetup({ code }), "Двофакторну автентифікацію увімкнено");
    if (res.ok) {
      setTwoFactorEnabled(true);
      setIsTwoFactorPending(false);
    }
  };

  const handleDisableTwoFactor = async () => {
    const res = await executeAction(
      () => updateTwoFactorConfig({ isEnabled: false, method: "email" }),
      "Двофакторну автентифікацію вимкнено",
    );
    if (res.ok) setTwoFactorEnabled(false);
  };

  const handleCancelTwoFactor = () => {
    setIsTwoFactorPending(false);
  };

  const handleRevokeSession = async (sessionId: string) => {
    const res = await executeAction(() => revokeSession(sessionId), "Сесію завершено");
    if (res.ok) setActiveSessions((prev) => prev && prev.filter((session) => session.id !== sessionId));
  };

  const handleRevokeAllSessions = async () => {
    const res = await executeAction(() => revokeAllSessions(), "Усі інші сесії успішно завершено");
    if (res.ok) setActiveSessions((prev) => prev && prev.filter((session) => session.isCurrent));
  };

  const handleSavePreferences = async (prefs: UserPreferences) => {
    const res = await executeAction(() => patchPreferences(prefs), "Налаштування збережено");
    if (res.ok) setSavedPreferences(prefs);
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Налаштування профілю</h1>
        <Link href="/profile" className={styles.backLink}>
          Повернутися до профілю
        </Link>
      </div>

      <div className={styles.layout}>
        <nav className={styles.sidebar} aria-label="Розділи налаштувань">
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === "general" ? styles.tabBtnActive : ""}`}
            onClick={() => setActiveTab("general")}
          >
            Профіль
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === "security" ? styles.tabBtnActive : ""}`}
            onClick={() => setActiveTab("security")}
          >
            Безпека
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === "preferences" ? styles.tabBtnActive : ""}`}
            onClick={() => setActiveTab("preferences")}
          >
            Приватність та плеєр
          </button>
        </nav>

        <main className={styles.content}>
          {activeTab === "general" && (
            <GeneralTab
              initialData={{
                username: profile.username,
                email: profile.email,
                firstname: profile.firstname || "",
                lastname: profile.lastname || "",
                bio: profile.bio || "",
                avatarURL: profile.avatarURL,
              }}
              isSaving={isSaving}
              onSaveProfile={handleSaveProfile}
              onUploadAvatar={handleUploadAvatar}
              onDeleteAvatar={handleDeleteAvatar}
              onError={(text) => showNotify(text, "error")}
            />
          )}

          {activeTab === "security" && (
            <SecurityTab
              isTwoFactorEnabled={twoFactorEnabled}
              isTwoFactorPending={isTwoFactorPending}
              email={profile.email}
              secondsLeft={secondsLeft}
              canResend={canResend}
              sessions={activeSessions}
              isSaving={isSaving}
              onChangePassword={handleChangePassword}
              onError={(text) => showNotify(text, "error")}
              onRequestTwoFactor={handleRequestTwoFactor}
              onVerifyTwoFactor={handleVerifyTwoFactor}
              onCancelTwoFactor={handleCancelTwoFactor}
              onDisableTwoFactor={handleDisableTwoFactor}
              onRevokeSession={handleRevokeSession}
              onRevokeAllSessions={handleRevokeAllSessions}
            />
          )}

          {activeTab === "preferences" &&
            (savedPreferences ? (
              <PreferencesTab
                initialPreferences={savedPreferences}
                isSaving={isSaving}
                onSavePreferences={handleSavePreferences}
              />
            ) : (
              <div className={styles.alertError}>Не вдалося завантажити налаштування. Оновіть сторінку.</div>
            ))}
        </main>
      </div>
    </div>
  );
}
