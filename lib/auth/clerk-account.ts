import { and, eq, sql } from "drizzle-orm";
import { clerkClient, type User } from "@clerk/nextjs/server";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { clerkIdentity } from "@/db/clerkIdentitySchema";
import { user } from "@/db/userSchema";
import { db } from "@/lib/db";

const accountColumns = { id: user.id, email: user.email, name: user.name };

export function verifiedClerkEmail(identity: Pick<User, "primaryEmailAddress">) {
  const primary = identity.primaryEmailAddress;
  return primary?.verification?.status === "verified"
    ? primary.emailAddress.trim().toLowerCase()
    : null;
}

export async function resolveClerkAccount(
  identity: Pick<User, "id" | "fullName">,
  email: string,
  options?: { isMissingIdentity: (clerkUserId: string) => Promise<boolean> },
) {
  return db.transaction(async (tx) => {
    const findLinkedAccount = async () => {
      const [account] = await tx.select(accountColumns)
        .from(clerkIdentity)
        .innerJoin(user, eq(user.id, clerkIdentity.userId))
        .where(eq(clerkIdentity.clerkUserId, identity.id));
      return account;
    };

    const linked = await findLinkedAccount();
    if (linked) return linked;

    const emailMatch = sql`lower(trim(${user.email})) = ${email}`;
    const matches = await tx.select(accountColumns).from(user).where(emailMatch).limit(2).for("update");
    if (matches.length > 1) throw new Error("Multiple store accounts match the verified email.");
    let [account] = matches;

    if (!account) {
      [account] = await tx.insert(user)
        .values({ email, name: identity.fullName })
        .onConflictDoNothing({ target: user.email })
        .returning(accountColumns);

      if (!account) {
        [account] = await tx.select(accountColumns).from(user).where(eq(user.email, email)).for("update");
      }
    }

    if (!account) throw new Error("Could not resolve the Clerk store account.");
    const [created] = await tx.insert(clerkIdentity)
      .values({ clerkUserId: identity.id, userId: account.id })
      .onConflictDoNothing()
      .returning({ userId: clerkIdentity.userId });

    if (created) return account;

    const concurrentLink = await findLinkedAccount();
    if (concurrentLink?.id === account.id) return concurrentLink;

    if (!concurrentLink && options && account.email.trim().toLowerCase() === email) {
      const [previousLink] = await tx.select({ clerkUserId: clerkIdentity.clerkUserId })
        .from(clerkIdentity)
        .where(eq(clerkIdentity.userId, account.id))
        .for("update");

      // Test/live instances and recreated users have different Clerk IDs. Never
      // replace a link while its original identity still exists in this instance.
      if (previousLink && await options.isMissingIdentity(previousLink.clerkUserId)) {
        const [relinked] = await tx.update(clerkIdentity)
          .set({ clerkUserId: identity.id })
          .where(and(
            eq(clerkIdentity.userId, account.id),
            eq(clerkIdentity.clerkUserId, previousLink.clerkUserId),
          ))
          .returning({ userId: clerkIdentity.userId });
        if (relinked) return account;
      }
    }

    throw new Error("The store account is already linked to another Clerk identity.");
  });
}

export async function getClerkStoreSession(userId: string) {
  const client = await clerkClient();
  const identity = await client.users.getUser(userId);
  const email = verifiedClerkEmail(identity);
  if (!email) return null;

  const account = await resolveClerkAccount(identity, email, {
    async isMissingIdentity(previousUserId) {
      // Development email verification must never replace a production link
      // when an environment accidentally shares the store database.
      if (!process.env.CLERK_SECRET_KEY?.startsWith("sk_live_")) return false;

      try {
        await client.users.getUser(previousUserId);
        return false;
      } catch (error) {
        if (
          isClerkAPIResponseError(error) &&
          error.status === 404 &&
          error.errors.some((entry) => entry.code === "resource_not_found")
        ) return true;

        // An outage, rate limit, or invalid key is not proof of a stale identity.
        throw error;
      }
    },
  });
  return {
    id: account.id,
    email: account.email,
    adminEmail: account.email.trim().toLowerCase() === email ? email : null,
    user: { email: account.email, name: account.name ?? identity.fullName },
  };
}
