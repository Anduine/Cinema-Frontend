import { redirect } from "next/navigation";
import { getLoginURL } from "@/config/auth.config";
import { PAGES } from "@/config/pages.config";
import { getMyProfileServer } from "@/services/server.user";
import ProfileView from "@/components/ui/user-profile/ProfileView/ProfileView";
import ProfileLoadError from "@/components/ui/user-profile/ProfileLoadError/ProfileLoadError";

export async function generateMetadata() {
  return {
    title: "Мій профіль",
  };
}

async function PersonalProfile() {
  const profileResult = await getMyProfileServer();

  if (profileResult.status === "unauthorized") redirect(getLoginURL(PAGES.MY_PROFILE));
  if (profileResult.status !== "ok") return <ProfileLoadError />;

  return <ProfileView isPersonal={true} profile={profileResult.data.data} />;
}
export default PersonalProfile;
