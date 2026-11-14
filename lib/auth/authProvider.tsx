"use client";

import { useClerk } from "@clerk/nextjs";
import { createContext, useContext } from "react";

type AccountSession = {
  id: string;
  email: string;
  user: { email: string; name: string | null };
};

type SessionContextValue = {
  data: AccountSession | null;
  status: "loading" | "authenticated" | "unauthenticated";
  signOut: () => void;
};

const AccountSessionContext = createContext<SessionContextValue | null>(null);
const loginUrl = "/auth/login";

export function useAccountSession() {
  const session = useContext(AccountSessionContext);
  if (!session) throw new Error("Account session provider is missing.");
  return session;
}

export function ClerkAccountSession({ children, session }: { children: React.ReactNode; session: AccountSession | null }) {
  const clerk = useClerk();
  return (
    <AccountSessionContext.Provider value={{
      data: session,
      status: session ? "authenticated" : "unauthenticated",
      signOut: () => void clerk.signOut({ redirectUrl: loginUrl }),
    }}>
      {children}
    </AccountSessionContext.Provider>
  );
}
