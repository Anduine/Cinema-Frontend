import EditUserPage from "./EditUserPage";

export async function generateMetadata() {
  return {
    title: "Юзери - редагування",
  };
}

interface Props {
  params: Promise<{ id: string }>;
}

function AdminEditUserPage({ params }: Props) {
  return <EditUserPage params={params} />;
}
export default AdminEditUserPage;
