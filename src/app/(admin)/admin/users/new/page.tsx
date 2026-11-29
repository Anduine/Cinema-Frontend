import NewUserPage from "@/app/(admin)/admin/users/new/NewUserPage";

export async function generateMetadata() {
  return {
    title: "Юзери - створення нового",
  };
}

function page() {
  return <NewUserPage />;
}
export default page;
