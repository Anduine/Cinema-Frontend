"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAvatarURL } from "@/config/avatar.config";
import { UserProfile } from "@/types/";
import { updateProfile, uploadAvatar } from "@/services/profile.service";
import { AvatarDropzone } from "../user-profile/AvatarDropzone/AvatarDropzone";
import styles from "./ProfileEdit.module.css";
import { PAGES } from "@/config/pages.config";

interface Props {
  initialProfile: UserProfile;
}

function ProfileEditForm({ initialProfile }: Props) {
  const router = useRouter();

  const [firstname, setFirstname] = useState(initialProfile.firstname || "");
  const [lastname, setLastname] = useState(initialProfile.lastname || "");
  const [bio, setBio] = useState(initialProfile.bio || "");

  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(getAvatarURL(initialProfile.avatarURL));
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    if (!selectedFile) return;

    const objectUrl = URL.createObjectURL(selectedFile);
    setAvatarPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      if (selectedFile) {
        const ok = await uploadAvatar(selectedFile);
        if (!ok) {
          throw new Error("Не вдалося завантажити аватар");
        }
      }

      const success = await updateProfile({ firstname, lastname, bio });
      if (!success) {
        throw new Error("Не вдалося оновити дані профілю");
      }

      setMessage({ text: "Профіль успішно оновлено!", isError: false });

      router.refresh();

      setTimeout(() => router.push(PAGES.MY_PROFILE), 1500);
    } catch (err: any) {
      setMessage({ text: err.message || "Сталася помилка", isError: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h2 className={styles.title}>Налаштування профілю</h2>

      <div className={styles.avatarSection}>
        <AvatarDropzone
          src={avatarPreview}
          username={initialProfile.username}
          disabled={isSubmitting}
          onFileSelect={setSelectedFile}
          onError={(text) => setMessage({ text, isError: true })}
        />
        <p className={styles.hint}>Натисніть на коло або перетягніть на нього фото (JPG, PNG або WebP, до 5 МБ)</p>
      </div>

      <div className={styles.inputGroup}>
        <label>Юзернейм (не можна змінити)</label>
        <input type="text" value={initialProfile.username} disabled className={styles.disabledInput} />
      </div>

      <div className={styles.row}>
        <div className={styles.inputGroup}>
          <label>Ім'я</label>
          <input type="text" value={firstname} onChange={(e) => setFirstname(e.target.value)} placeholder="Ваше ім'я" />
        </div>
        <div className={styles.inputGroup}>
          <label>Прізвище</label>
          <input type="text" value={lastname} onChange={(e) => setLastname(e.target.value)} placeholder="Ваше прізвище" />
        </div>
      </div>

      <div className={styles.inputGroup}>
        <label>Про себе (Bio)</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Розкажіть трохи про себе..." rows={4} />
      </div>

      {message && <div className={message.isError ? styles.errorMessage : styles.successMessage}>{message.text}</div>}

      <div className={styles.actions}>
        <button type="button" onClick={() => router.push(PAGES.MY_PROFILE)} className={styles.cancelBtn} disabled={isSubmitting}>
          Скасувати
        </button>
        <button type="submit" className={styles.saveBtn} disabled={isSubmitting}>
          {isSubmitting ? "Збереження..." : "Зберегти зміни"}
        </button>
      </div>
    </form>
  );
}
export default ProfileEditForm;
