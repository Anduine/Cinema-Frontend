"use client";

import { useState } from "react";
import { UserPreferences } from "@/types";
import styles from "../Settings.module.css";

interface Props {
  initialPreferences: UserPreferences;
  isSaving: boolean;
  onSavePreferences: (prefs: UserPreferences) => Promise<void>;
}

export function PreferencesTab({ initialPreferences, isSaving, onSavePreferences }: Props) {
  const [prefs, setPrefs] = useState<UserPreferences>(initialPreferences);

  const toggle = (key: keyof UserPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSavePreferences(prefs);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.content}>
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Приватність</h3>
        <p className={styles.cardDescription}>Керуйте тим, що бачать інші користувачі на сторінці вашого профілю</p>

        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h4>Публічний список «Обране»</h4>
            <p>Дозволити іншим користувачам переглядати ваші улюблені фільми та серіали</p>
          </div>
          <label className={styles.switch}>
            <input type="checkbox" checked={prefs.isFavoritesPublic} onChange={() => toggle("isFavoritesPublic")} />
            <span className={styles.slider} />
          </label>
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h4>Показувати ім&apos;я та прізвище</h4>
            <p>Якщо вимкнено, у профілі відображатиметься лише ваш Username</p>
          </div>
          <label className={styles.switch}>
            <input type="checkbox" checked={prefs.showFullName} onChange={() => toggle("showFullName")} />
            <span className={styles.slider} />
          </label>
        </div>
      </div>

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Відеоплеєр та сповіщення</h3>
        <p className={styles.cardDescription}>Налаштування перегляду за замовчуванням та поштових розсилок</p>

        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h4>Автоперехід до наступної серії</h4>
            <p>Автоматично запускати наступний епізод після завершення поточного</p>
          </div>
          <label className={styles.switch}>
            <input type="checkbox" checked={prefs.autoplayNextEpisode} onChange={() => toggle("autoplayNextEpisode")} />
            <span className={styles.slider} />
          </label>
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h4>Якість відео за замовчуванням</h4>
            <p>Бажана роздільна здатність при старті плеєра</p>
          </div>
          <div style={{ width: 140 }}>
            <div className={styles.inputGroup} style={{ marginBottom: 0 }}>
              <select
                value={prefs.defaultQuality}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    defaultQuality: e.target.value as UserPreferences["defaultQuality"],
                  }))
                }
              >
                <option value="auto">Авто</option>
                <option value="1080p">1080p FullHD</option>
                <option value="720p">720p HD</option>
                <option value="480p">480p SD</option>
              </select>
            </div>
          </div>
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h4>Сповіщення про нові серії</h4>
            <p>Отримувати листи на email при виході нових епізодів з вашого списку</p>
          </div>
          <label className={styles.switch}>
            <input type="checkbox" checked={prefs.notifyNewEpisodes} onChange={() => toggle("notifyNewEpisodes")} />
            <span className={styles.slider} />
          </label>
        </div>

        <div style={{ marginTop: 24 }}>
          <button type="submit" className={styles.primaryBtn} disabled={isSaving}>
            {isSaving ? "Збереження..." : "Зберегти налаштування"}
          </button>
        </div>
      </div>
    </form>
  );
}
