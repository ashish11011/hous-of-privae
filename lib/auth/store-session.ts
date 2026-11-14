import { auth } from "@clerk/nextjs/server";
import { cache } from "react";
import { getClerkStoreSession } from "./clerk-account";

async function readStoreSession() {
  const { userId } = await auth();
  return userId ? getClerkStoreSession(userId) : null;
}

export const getStoreSession = typeof cache === "function" ? cache(readStoreSession) : readStoreSession;
