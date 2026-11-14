import { accountReturnUrl } from "@/lib/auth/return-url";
import { ClerkAuthForm } from "./ClerkAuthForm";
import type { AuthMode } from "./AuthCard";

export type AuthSearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function AccountAuthPage({ mode, searchParams }: {
  mode: AuthMode;
  searchParams: AuthSearchParams;
}) {
  const query = await searchParams;
  const destination = query.callbackUrl || query.redirect || query.redirect_url;
  const returnUrl = accountReturnUrl(typeof destination === "string" ? destination : null);
  const continuation = query.continue === "1";

  return (
    <ClerkAuthForm
      key={`${mode}:${returnUrl}:${continuation}`}
      mode={mode}
      returnUrl={returnUrl}
      continuation={continuation}
    />
  );
}
