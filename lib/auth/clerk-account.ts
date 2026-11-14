import { eq, sql } from "drizzle-orm";
import { clerkClient, type User } from "@clerk/nextjs/server";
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

export async function resolveClerkAccount(identity: Pick<User, "id" | "fullName">, email: string) {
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
    const matches = await tx.select(accountColumns).from(user).where(emailMatch).limit(2);
    if (matches.length > 1) throw new Error("Multiple store accounts match the verified email.");
    let [account] = matches;

    if (!account) {
      [account] = await tx.insert(user)
        .values({ email, name: identity.fullName })
        .onConflictDoNothing({ target: user.email })
        .returning(accountColumns);

      if (!account) {
        [account] = await tx.select(accountColumns).from(user).where(eq(user.email, email));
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
    throw new Error("The store account is already linked to another Clerk identity.");
  });
}

export async function getClerkStoreSession(userId: string) {
  const identity = await (await clerkClient()).users.getUser(userId);
  const email = verifiedClerkEmail(identity);
  if (!email) return null;

  const account = await resolveClerkAccount(identity, email);
  return {
    id: account.id,
    email: account.email,
    adminEmail: account.email.trim().toLowerCase() === email ? email : null,
    user: { email: account.email, name: account.name ?? identity.fullName },
  };
}
