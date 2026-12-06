import { ClerkAPIResponseError } from "@clerk/nextjs/errors";
import type { User } from "@clerk/nextjs/server";

type TestClerkUser = Pick<User, "id" | "fullName" | "primaryEmailAddress">;

export const clerkTestUsers = new Map<string, TestClerkUser | Error | null>();
export const clerkUserLookups: string[] = [];

export async function clerkClient() {
  return {
    users: {
      async getUser(id: string) {
        clerkUserLookups.push(id);
        if (!clerkTestUsers.has(id)) throw new Error(`Unexpected Clerk lookup: ${id}`);
        const identity = clerkTestUsers.get(id);
        if (identity instanceof Error) throw identity;
        if (!identity) {
          throw new ClerkAPIResponseError("User not found", {
            status: 404,
            data: [{ code: "resource_not_found", message: "User not found" }],
          });
        }
        return identity;
      },
    },
  };
}
