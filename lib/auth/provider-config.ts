export function requireClerkKeys() {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!publishableKey || !process.env.CLERK_SECRET_KEY) {
    throw new Error("Clerk authentication requires both Clerk keys for the selected instance.");
  }
  return publishableKey;
}
