import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-semibold text-primary">Create your account</h1>
      <SignUpForm />
    </>
  );
}
