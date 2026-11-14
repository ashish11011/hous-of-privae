import { getStoreSession } from "@/lib/auth/store-session";
import { redirect } from "next/navigation";
import WishlistClient from "./WishlistClient";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const session = await getStoreSession();

  if (!session?.email) {
    redirect("/auth/login?callbackUrl=/my-wishlist");
  }

  return <WishlistClient />;
}
