"use server";

import { orderTable } from "@/db/schema";
import { getStoreSession } from "@/lib/auth/store-session";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";

export const useGetAllOrderList = async () => {
  try {
    return await db.select().from(orderTable);
  } catch (error) {
    console.error("Failed to fetch orders", error);
    return [];
  }
};

export async function getUserOrderData() {
  const session = await getStoreSession();
  const userId = session?.id;
  if (!userId) return [];
  try {
    return await db
      .select()
      .from(orderTable)
      .where(eq(orderTable.userId, userId));
  } catch (error) {
    console.error("Failed to fetch user orders", error);
    return [];
  }
}
