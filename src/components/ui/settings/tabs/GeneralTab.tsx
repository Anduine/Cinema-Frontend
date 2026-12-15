"use client";

import { useState, useRef, useEffect } from "react";
import { getAvatarURL } from "@/config/avatar.config";
import { AvatarDropzone } from "@/components/ui/user-profile/AvatarDropzone/AvatarDropzone";
import styles from "../Settings.module.css";

export interface GeneralProfilePayload {
  username: string;
  firstname: string;
  lastname: string;
  bio: string;
}

interface Props {
  initialData: GeneralProfilePayload & { email: string; avatarURL?: string };
  isSaving: boolean;
  onSaveProfile: (data: GeneralProfilePayload) => Promise<void>;
  onUploadAvatar: (file: File) => Promise<boolean>;
  onDeleteAvatar: () => Promise<boolean>;
  onError: (message: string) => void;
}

export function GeneralTab({ initialData, isSaving, onSaveProfile, onUploadAvatar, onDeleteAvatar, onError }: Props) {
  const [username, setUsername] = useState(initialData.username);
  const [firstname, setFirstname] = useState(initialData.firstname || "");
  const [lastname, setLastname] = useState(initialData.lastname || "");
  const [bio, setBio] = useState(initialData.bio || "");
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [pendingAvatar, setPendingAvatar] = useState<File | null>(null); // обрано, але ще не збережено

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!localPreview) return;
    return () => URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  const handleAvatarSelect = (file: File) => {
    setPendingAvatar(file);
    setLocalPreview(URL.createObjectURL(file));
  };

  // При помилці вибір лишається, щоб можна було повторити спробу
  const handleSaveAvatar = async () => {
    if (!pendingAvatar) return;
    const ok = await onUploadAvatar(pendingAvatar);
    if (ok) setPendingAvatar(null);
  };

  const handleCancelAvatar = () => {
    setPendingAvatar(null);
    setLocalPreview(null);
  };

  const handleDeleteAvatarClick = async () => {
    const ok = await onDeleteAvatar();
    if (ok) setLocalPreview(null);
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    await onSaveProfile({
      username: username.trim(),
      firstname: firstname.trim(),
      lastname: lastname.trim(),
      bio: bio.trim(),
    });
  };

  const displayAvatar = localPreview || getAvatarURL(initialData.avatarURL);

  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>Основна інформація</h3>
      <p className={styles.cardDescription}>Ці дані відображатимуться у вашому профілі та біля коментарів</p>

      <div className={styles.avatarSection}>
        <AvatarDropzone
          src={displayAvatar}
          username={username}
          disabled={isSaving}
          inputRef={fileInputRef}
          onFileSelect={handleAvatarSelect}
          onError={onError}
        />

        <div className={styles.avatarActions}>
          <div className={styles.avatarButtons}>
            <button
              type="button"
              className={styles.secondaryBtn}
              disabled={isSaving}
              onClick={() => fileInputRef.current?.click()}
            >
              Змінити фото
            </button>

            {pendingAvatar && (
              <>
                <button type="button" className={styles.primaryBtn} disabled={isSaving} onClick={handleSaveAvatar}>
                  {isSaving ? "Збереження..." : "Зберегти фото"}
                </button>
                <button type="button" className={styles.secondaryBtn} disabled={isSaving} onClick={handleCancelAvatar}>
                  Скасувати
                </button>
              </>
            )}

            {!pendingAvatar && (initialData.avatarURL || localPreview) && (
              <button type="button" className={styles.dangerBtn} disabled={isSaving} onClick={handleDeleteAvatarClick}>
                Видалити
              </button>
            )}
          </div>
          <p className={styles.hint}>
            Перетягніть фото на аватар або натисніть на нього. JPG, PNG або WebP. Максимальний розмір — 5 МБ.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className={styles.row}>
          <div className={styles.inputGroup}>
            <label htmlFor="settings-username">Username</label>
            <input
              id="settings-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={50}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="settings-email">Email</label>
            <input id="settings-email" type="email" value={initialData.email} disabled />
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.inputGroup}>
            <label htmlFor="settings-firstname">Ім&apos;я</label>
            <input
              id="settings-firstname"
              type="text"
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              maxLength={100}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="settings-lastname">Прізвище</label>
            <input
              id="settings-lastname"
              type="text"
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
              maxLength={100}
            />
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="settings-bio">Про себе</label>
          <textarea
            id="settings-bio"
            placeholder="Улюблені жанри, режисери або кілька слів про себе..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={300}
          />
        </div>

        <button type="submit" className={styles.primaryBtn} disabled={isSaving}>
          {isSaving ? "Збереження..." : "Зберегти зміни"}
        </button>
      </form>
    </div>
  );
}
