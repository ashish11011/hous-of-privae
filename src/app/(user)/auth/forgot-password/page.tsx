import { AccountAuthPage, type AuthSearchParams } from "@/components/auth/AccountAuthPage";

export default function Page({ searchParams }: { searchParams: AuthSearchParams }) {
  return <AccountAuthPage mode="forgot-password" searchParams={searchParams} />;
}
