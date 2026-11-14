import { getStoreSession } from "@/lib/auth/store-session";
import { isAdminEmail } from "./adminEmails";

export async function getOrderAdmin() {
  const session = await getStoreSession();
  if (!session?.id || !isAdminEmail(session.adminEmail)) return null;
  return { id: session.id };
}

export async function requireAdmin() {
  const admin = await getOrderAdmin();
  if (!admin) throw new Error("Admin sign-in is required.");
  return admin;
}
