import { safeRedirectPath } from "@/lib/safeRedirect";
import LoginForm from "./LoginForm";

export default async function Login({ searchParams }: { searchParams: Promise<{ message?: string; next?: string }> }) {
  const { message, next } = await searchParams;
  const redirectTo = safeRedirectPath(next);
  return <LoginForm redirectTo={redirectTo} message={message} />;
}
