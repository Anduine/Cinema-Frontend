"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUserById, updateUser } from "@/services/admin/users.service";
import { PAGES } from "@/config/pages.config";
import { useNotifications } from "@/contexts/NotificationsContext";
import { UserFormData, UserProfile } from "@/types";
import UserForm from "@/components/ui/admin-components/Forms/UserForm/UserForm";
import styles from "../../AdminPage.module.css";

interface Props {
  params: Promise<{ id: string }>;
}

function EditUserPage({ params }: Props) {
  const { id: userId } = use(params);

  const router = useRouter();
  const { showNotify } = useNotifications();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const resp = await getUserById(userId);

    if (!resp) {
      showNotify("Користувача не знайдено", "error");
      router.push(PAGES.ADMIN.USERS);
      return;
    }

    setUser(resp);
    setIsLoading(false);
  };

  const handleSubmit = async (data: UserFormData) => {
    setIsSubmitting(true);
    const success = await updateUser(userId, data);

    if (success) {
      showNotify("Дані користувача успішно оновлено!", "success");
      router.push(PAGES.ADMIN.USERS);
    } else {
      showNotify("Помилка при оновленні даних користувача", "error");
    }
    setIsSubmitting(false);
  };

  if (isLoading) return <div className={styles.loader}>Завантаження...</div>;

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitleCenter}>Редагування користувача</h1>
      </div>
      <div className={styles.formWrapper}>
        <UserForm initialData={user} onSubmit={handleSubmit} isLoading={isSubmitting} isEditMode={true} />
      </div>
    </div>
  );
}

export default EditUserPage;
