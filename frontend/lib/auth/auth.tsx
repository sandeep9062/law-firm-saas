"use client";
/**
 * Mock auth behind a provider-agnostic interface. To adopt NextAuth or Clerk,
 * replace the body of AuthProvider and keep the useAuth() contract.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@/types";
import { mockUser } from "@/mocks/cases";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";
interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, firmName: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
}

const STORAGE_KEY = "green-cases.session";
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    let authenticated = false;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        authenticated = true;
        const id = setTimeout(() => {
          setUser(JSON.parse(raw) as User);
          setStatus("authenticated");
        }, 0);
        return () => clearTimeout(id);
      }
    } catch { /* storage unavailable */ }
    if (!authenticated) {
      const id = setTimeout(() => setStatus("unauthenticated"), 0);
      return () => clearTimeout(id);
    }
  }, []);

  const persist = (u: User) => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(u)); } catch { /* ignore */ }
    setUser(u); setStatus("authenticated");
  };

  const signIn = useCallback(async (email: string) => { persist({ ...mockUser, email }); }, []);
  const signUp = useCallback(async (name: string, firmName: string, email: string) => {
    persist({ ...mockUser, name, firmName, email });
  }, []);
  const signOut = useCallback(() => {
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    setUser(null); setStatus("unauthenticated");
  }, []);

  const value = useMemo(() => ({ user, status, signIn, signUp, signOut }), [user, status, signIn, signUp, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
