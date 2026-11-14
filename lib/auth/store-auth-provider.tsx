import { ClerkProvider } from "@clerk/nextjs";
import { ClerkAccountSession } from "./authProvider";
import { requireClerkKeys } from "./provider-config";
import { getStoreSession } from "./store-session";

export default async function StoreAuthProvider({ children }: { children: React.ReactNode }) {
  const publishableKey = requireClerkKeys();
  const session = await getStoreSession().catch((error) => {
    console.error("Could not load the store session.", error);
    return null;
  });

  return (
    <ClerkProvider
      dynamic
      publishableKey={publishableKey}
      signInUrl="/auth/login"
      signUpUrl="/auth/signup"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
    >
      <ClerkAccountSession session={session}>{children}</ClerkAccountSession>
    </ClerkProvider>
  );
}
