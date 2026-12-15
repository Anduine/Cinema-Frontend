"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { PAGES } from "@/config/pages.config";
import { getUsersList, deleteUser } from "@/services/admin/users.service";
import { useNotifications } from "@/contexts/NotificationsContext";
import { UserProfile } from "@/types";
import UsersTable from "@/components/ui/admin-components/Tables/UsersTable/UsersTable";
import CircleTimer from "@/components/ui/CircleTimer/CircleTimer";

import styles from "../AdminPage.module.css";

export default function UsersPage() {
  const { showNotify } = useNotifications();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await getUsersList(1, 50);

      if (response && response.data) {
        setUsers(response.data);
      } else {
        showNotify("Не вдалося отримати список користувачів.", "error");
      }
    } catch (error) {
      showNotify("Помилка сервера при завантаженні користувачів.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string, username: string) => {
    if (
      !window.confirm(
        `Ви впевнені, що хочете видалити користувача "@${username}"? Ця дія незворотна і видалить весь прогрес користувача.`,
      )
    ) {
      return;
    }

    try {
      const success = await deleteUser(id);
      if (success) {
        setUsers((prev) => prev.filter((user) => user.id !== id));
        showNotify(`Користувача "${username}" успішно видалено.`, "success");
      } else {
        showNotify(`Помилка при видаленні користувача "${username}".`, "error");
      }
    } catch (error) {
      showNotify("Помилка на сервері під час видалення.", "error");
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Юзери</h1>
        <Link href={PAGES.ADMIN.USERS_NEW} className={styles.createBtn}>
          + Додати юзера
        </Link>
      </div>

      {isLoading ? (
        <div className={styles.loader}>
          Завантаження...
          <CircleTimer />
        </div>
      ) : (
        <UsersTable users={users} handleDelete={handleDelete} />
      )}
    </div>
  );
}
