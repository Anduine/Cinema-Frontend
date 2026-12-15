import { getUserProfile } from "@/services/profile.service";
import ProfileView from "@/components/ui/user-profile/ProfileView/ProfileView";

interface Props {
  params: Promise<{
    username: string;
  }>;
}

export async function generateMetadata({ params }: Props) {
  if (!(await params).username) {
    return {
      title: "Невідомий профіль",
    };
  }

  return {
    title: `Профіль ${(await params).username}`,
  };
}

async function PublicProfile({ params }: Props) {
  const profileResp = await getUserProfile((await params).username);

  if (!profileResp) {
    return <div className="information-block">Не вдалося завантажити профіль</div>;
    // redirect("/login");
  }

  return <ProfileView isPersonal={true} profile={profileResp.data} />;
}
export default PublicProfile;
