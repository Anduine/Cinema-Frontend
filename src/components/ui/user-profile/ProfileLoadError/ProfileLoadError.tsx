"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

function ProfileLoadError() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="information-block" role="alert">
      <p>Не вдалося завантажити профіль</p>
      <button type="button" disabled={isPending} onClick={() => startTransition(() => router.refresh())}>
        {isPending ? "Завантаження..." : "Спробувати знову"}
      </button>
    </div>
  );
}
export default ProfileLoadError;
