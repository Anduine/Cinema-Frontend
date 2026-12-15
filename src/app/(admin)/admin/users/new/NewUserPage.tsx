"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PAGES } from "@/config/pages.config";
import { createUser } from "@/services/admin/users.service";
import { useNotifications } from "@/contexts/NotificationsContext";
import UserForm, { UserFormData } from "@/components/ui/admin-components/Forms/UserForm/UserForm";
import styles from "../../AdminPage.module.css";

function NewUserPage() {
  const router = useRouter();
  const { showNotify } = useNotifications();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: UserFormData) => {
    setIsSubmitting(true);
    const success = await createUser(data);

    if (success) {
      showNotify("Користувача успішно створено!", "success");
      router.push(PAGES.ADMIN.USERS);
    } else {
      showNotify("Помилка при створенні користувача", "error");
    }
    setIsSubmitting(false);
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitleCenter}>Реєстрація нового користувача</h1>
      </div>
      <div className={styles.formWrapper}>
        <UserForm onSubmit={handleSubmit} isLoading={isSubmitting} isEditMode={false} />
      </div>
    </div>
  );
}

export default NewUserPage;
