"use client";

import { useState } from "react";
import styles from "../Form.module.css";

export interface UserFormData {
  username: string;
  email: string;
  role: string;
  password?: string;
  firstname: string;
  lastname: string;
  bio: string;
}

interface Props {
  initialData?: Partial<UserFormData> | null;
  onSubmit: (data: UserFormData) => Promise<void>;
  isLoading: boolean;
  isEditMode?: boolean;
}

function UserForm({ initialData, onSubmit, isLoading, isEditMode = false }: Props) {
  const [username, setUsername] = useState(initialData?.username || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [role, setRole] = useState(initialData?.role || "user");
  const [password, setPassword] = useState("");

  const [firstname, setFirstname] = useState(initialData?.firstname || "");
  const [lastname, setLastname] = useState(initialData?.lastname || "");
  const [bio, setBio] = useState(initialData?.bio || "");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit({
      username,
      email,
      role,
      password: password ? password : undefined,
      firstname,
      lastname,
      bio,
    });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h3 className={styles.sectionTitle}>Дані акаунта</h3>

      <div className={styles.group}>
        <label htmlFor="user-username">Нікнейм (Username)</label>
        <input
          id="user-username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={styles.input}
          autoComplete="off"
          required
        />
      </div>

      <div className={styles.group}>
        <label htmlFor="user-email">Email</label>
        <input
          id="user-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={styles.input}
          autoComplete="off"
          required
        />
      </div>

      <div className={styles.group}>
        <label htmlFor="user-password">
          Пароль {isEditMode && <span className={styles.optional}>(залиште порожнім, щоб не змінювати)</span>}
        </label>
        <input
          id="user-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={styles.input}
          autoComplete="new-password"
          required={!isEditMode}
        />
      </div>

      <div className={styles.group}>
        <label htmlFor="user-role">Роль</label>
        <select id="user-role" value={role} onChange={(e) => setRole(e.target.value)} className={styles.input} required>
          <option value="user">Користувач (User)</option>
          <option value="admin">Адміністратор (Admin)</option>
        </select>
      </div>

      <h3 className={styles.sectionTitle}>Профіль (Необов'язково)</h3>

      <div className={styles.group}>
        <label htmlFor="user-firstname">Ім'я</label>
        <input
          id="user-firstname"
          type="text"
          value={firstname}
          onChange={(e) => setFirstname(e.target.value)}
          className={styles.input}
        />
      </div>

      <div className={styles.group}>
        <label htmlFor="user-lastname">Прізвище</label>
        <input
          id="user-lastname"
          type="text"
          value={lastname}
          onChange={(e) => setLastname(e.target.value)}
          className={styles.input}
        />
      </div>

      <div className={styles.group}>
        <label htmlFor="user-bio">Про себе</label>
        <textarea id="user-bio" value={bio} onChange={(e) => setBio(e.target.value)} className={styles.input} rows={4} />
      </div>

      <button type="submit" disabled={isLoading} className={styles.submitBtn}>
        {isLoading ? "Збереження..." : isEditMode ? "Оновити користувача" : "Створити користувача"}
      </button>
    </form>
  );
}

export default UserForm;
