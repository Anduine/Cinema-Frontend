import { redirect } from "next/navigation";
import { getMyProfileServer, getPreferencesServer, getTwoFactorConfigServer } from "@/services/server.user";
import { SettingsContainer } from "@/components/ui/user-profile/settings/SettingsContainer";

export const metadata = {
  title: "Налаштування - CinemaApp",
};

async function SettingsPage() {
  const [profileResp, twoFaResp, prefResp] = await Promise.all([
    getMyProfileServer(),
    getTwoFactorConfigServer(),
    getPreferencesServer(),
  ]);

  if (!profileResp) {
    redirect("/login");
  }

  return (
    <SettingsContainer
      profile={profileResp.data}
      twoFactor={twoFaResp?.data ?? null}
      preferences={prefResp?.data ?? null}
    />
  );
}
export default SettingsPage;
