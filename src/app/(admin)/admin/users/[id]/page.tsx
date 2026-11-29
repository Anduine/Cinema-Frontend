import EditUserPage from "./EditUserPage";

export async function generateMetadata() {
  return {
    title: "Юзери - редагування",
  };
}

function AdminEditUserPage() {
  return <EditUserPage params={null} />;
}
export default AdminEditUserPage;
