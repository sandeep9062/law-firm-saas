"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Briefcase, LogOut, Menu, Settings, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/auth";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { DisclaimerFooter } from "./disclaimer-footer";

interface NavItem { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean }
const nav: NavItem[] = [
  { href: "/app", label: "Cases", icon: Briefcase, match: (p) => p === "/app" || p.startsWith("/app/cases") },
  { href: "/app/settings", label: "Settings", icon: Settings, match: (p) => p.startsWith("/app/settings") },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, status, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => { if (status === "unauthenticated") router.replace("/login"); }, [status, router]);
  useEffect(() => {
    const id = setTimeout(() => setOpen(false), 0);
    return () => clearTimeout(id);
  }, [pathname]);

  if (status !== "authenticated" || !user) {
    return <div role="status" className="flex min-h-screen items-center justify-center text-muted-foreground">Loading your workspace…</div>;
  }

  const sidebar = (
    <nav aria-label="App" className="flex flex-1 flex-col gap-1 p-3">
      {nav.map(({ href, label, icon: Icon, match }) => (
        <Link key={href} href={href} aria-current={match(pathname) ? "page" : undefined}
          className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-primary-foreground/80 hover:bg-white/10",
            match(pathname) && "bg-white/15 text-primary-foreground")}>
          <Icon className="h-4 w-4" aria-hidden="true" />{label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1">
        <aside className="hidden w-60 shrink-0 flex-col bg-primary md:flex">
          <div className="flex h-16 items-center px-4 [&_a]:text-primary-foreground [&_span]:bg-accent">
            <Logo href="/app" />
          </div>
          {sidebar}
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
            <div className="flex w-64 flex-col bg-primary">{sidebar}</div>
            <button className="flex-1 bg-black/40" aria-label="Close menu" onClick={() => setOpen(false)} />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b px-5">
            <Button variant="ghost" size="icon" className="md:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <p className="ml-auto mr-4 text-right text-sm leading-tight">
              <span className="block font-medium">{user.name}</span>
              <span className="text-muted-foreground">{user.firmName}</span>
            </p>
            <Button variant="outline" size="sm" onClick={() => { signOut(); router.push("/login"); }}>
              <LogOut className="h-4 w-4" aria-hidden="true" />Log out
            </Button>
          </header>
          <main id="main" className="flex-1 p-5 md:p-8">{children}</main>
        </div>
      </div>
      <DisclaimerFooter />
    </div>
  );
}
