import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { DisclaimerFooter } from "@/components/layout/disclaimer-footer";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="container flex h-16 items-center"><Logo /></header>
      <main id="main" className="flex flex-1 items-start justify-center px-5 py-10 md:items-center">
        <div className="w-full max-w-md rounded-lg border bg-card p-6 shadow-sm md:p-8">{children}</div>
      </main>
      <DisclaimerFooter />
    </div>
  );
}
