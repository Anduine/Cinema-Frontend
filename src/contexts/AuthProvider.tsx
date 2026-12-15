"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getLoginURL, isProtectedPath } from "@/config/auth.config";
import { setSessionExpiredHandler } from "@/services/api";
import { getMe } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";

function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);

      const { pathname, search } = window.location;
      if (isProtectedPath(pathname)) router.replace(getLoginURL(pathname + search));
    });

    return () => setSessionExpiredHandler(null);
  }, [router, setUser]);

  useEffect(() => {
    const initAuth = async () => {
      const res = await getMe();

      setUser(res?.data);
    };

    initAuth();
  }, [setUser]);

  return <>{children}</>;
}
export default AuthProvider;
