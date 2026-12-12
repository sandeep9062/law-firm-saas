import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold text-primary">Log in</h1>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">Demo mode: any email and password will sign you in.</p>
      <LoginForm />
    </>
  );
}
