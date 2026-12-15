import { getProfileServer } from "@/services/server.user";
import ProfileView from "@/components/ui/user-profile/ProfileView/ProfileView";
import ProfileLoadError from "@/components/ui/user-profile/ProfileLoadError/ProfileLoadError";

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
  const profileResult = await getProfileServer((await params).username);

  if (profileResult.status === "notFound") {
    return <div className="information-block">Профіль не знайдено</div>;
  }
  if (profileResult.status !== "ok") return <ProfileLoadError />;

  return <ProfileView isPersonal={true} profile={profileResult.data.data} />;
}
export default PublicProfile;
