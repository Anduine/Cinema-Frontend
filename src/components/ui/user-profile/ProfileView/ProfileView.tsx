import Link from "next/link";
import { getAvatarURL } from "@/config/avatar.config";
import { UserProfile } from "@/types";
import ProfileLists from "../ProfileLists/ProfileLists";
import styles from "./ProfileView.module.css";
import ImageWithFallback from "@/components/ui/ImageWithFallback/ImageWithFallback";

interface Props {
  profile: UserProfile;
  isPersonal: boolean;
}

function ProfileView({ profile, isPersonal }: Props) {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.avatarContainer}>
          {/* unoptimized: оптимізатор Next.js блокує локальні адреси (MinIO на localhost) */}
          <ImageWithFallback
            src={profile.avatarURL ? getAvatarURL(profile.avatarURL) : ""}
            alt={`Аватар ${profile.username}`}
            width={150}
            height={150}
            unoptimized
            className={styles.avatar}
            fallbackClassName={styles.avatarFallback}
          />
        </div>

        <div className={styles.infoContainer}>
          <h1 className={styles.username}>{profile.username}</h1>

          <div className={styles.privateInfo}>
            {profile.email && (
              <p>
                <strong>Email:</strong> {profile.email}
              </p>
            )}
            {(profile.firstname || profile.lastname) && (
              <p>
                <strong>Ім&apos;я:</strong> {profile.firstname} {profile.lastname}
              </p>
            )}
          </div>

          {profile.bio && <p className={styles.bio}>{profile.bio}</p>}

          {isPersonal && (
            <Link href="/settings" className={styles.editBtn}>
              Редагувати профіль
            </Link>
          )}
        </div>
      </header>

      <ProfileLists isPersonal={isPersonal} />
    </div>
  );
}
export default ProfileView;
