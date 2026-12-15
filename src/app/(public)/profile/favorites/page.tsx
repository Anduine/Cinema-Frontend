import ProfileMediaList from "@/components/ui/user-profile/ProfileMediaList/ProfileMediaList";

export function generateMetadata() {
  return {
    title: "Список улюблених",
  };
}

function FavoritesPage() {
  return (
    <>
      <h1>Список улюблених</h1>
      <ProfileMediaList listType="favorites" />
    </>
  );
}
export default FavoritesPage;
