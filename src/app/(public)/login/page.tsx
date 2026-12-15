import LoginForm from "@/components/ui/AuthForms/LoginForm";
import { getSafeNextPath } from "@/config/auth.config";

interface Props {
  searchParams: Promise<{ next?: string | string[] }>;
}

async function LoginPage({ searchParams }: Props) {
  const { next } = await searchParams;

  return <LoginForm nextPath={getSafeNextPath(next)} />;
}
export default LoginPage;
