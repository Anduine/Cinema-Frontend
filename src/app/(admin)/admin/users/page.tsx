import UsersPage from "./UsersPage";

export async function generateMetadata() {
  return {
    title: "Юзери - таблиця",
  };
}

function AdminUsersPage() {
  return <UsersPage />;
}
export default AdminUsersPage;