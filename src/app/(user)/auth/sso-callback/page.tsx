import { ClerkAuthCallback } from "@/components/auth/ClerkAuthForm";
import type { AuthSearchParams } from "@/components/auth/AccountAuthPage";
import { accountReturnUrl } from "@/lib/auth/return-url";

export default async function Page({ searchParams }: { searchParams: AuthSearchParams }) {
  const { callbackUrl } = await searchParams;
  return <ClerkAuthCallback returnUrl={accountReturnUrl(typeof callbackUrl === "string" ? callbackUrl : null)} />;
}
