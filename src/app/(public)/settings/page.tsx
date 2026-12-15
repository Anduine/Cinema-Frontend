import { redirect } from "next/navigation";
import { getLoginURL } from "@/config/auth.config";
import { PAGES } from "@/config/pages.config";
import { getMyProfileServer, getPreferencesServer, getTwoFactorConfigServer } from "@/services/server.user";
import { SettingsContainer } from "@/components/ui/user-profile/settings/SettingsContainer";
import ProfileLoadError from "@/components/ui/user-profile/ProfileLoadError/ProfileLoadError";

export const metadata = {
  title: "Налаштування - CinemaApp",
};

async function SettingsPage() {
  const [profileResult, twoFaResult, prefResult] = await Promise.all([
    getMyProfileServer(),
    getTwoFactorConfigServer(),
    getPreferencesServer(),
  ]);

  if (profileResult.status === "unauthorized") redirect(getLoginURL(PAGES.SETTINGS));
  if (profileResult.status !== "ok") return <ProfileLoadError />;

  return (
    <SettingsContainer
      profile={profileResult.data.data}
      twoFactor={twoFaResult.data?.data ?? null}
      preferences={prefResult.data?.data ?? null}
    />
  );
}
export default SettingsPage;
