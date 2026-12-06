# Clerk authentication setup

The storefront uses Clerk for authentication. The custom burgundy screens cover sign-in, account creation, email verification, sign-in challenges, password recovery, and the social sign-in callback.

1. Use the development keys for the selected Clerk application, `app_3LdicxoZSPuIJpMzGSUhh7DrGut`. Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `.env.local`. With CLI access to the app, run `npx -y clerk@latest link --app app_3LdicxoZSPuIJpMzGSUhh7DrGut`, then `npx -y clerk@latest env pull`.
2. Enable required email, email verification by code, and password sign-in and sign-up. Enable first and last name as optional fields so the full-name form supports single names. Configure Google and Apple for sign-in and sign-up. Use email-code Device Trust. The custom flow also handles SMS codes, authenticator codes, and backup codes when Clerk offers them.
3. Apply the Drizzle migration `0016_clerk_identities.sql` to the target database before running Clerk sign-ins. Use the corresponding production Clerk keys in the production environment.
4. Keep `GIFT_CARD_ENCRYPTION_KEY` stable. If the environment previously relied on `NEXTAUTH_SECRET` for gift cards or referrals, copy that exact value into `GIFT_CARD_ENCRYPTION_KEY` before releasing the change. This preserves existing gift card codes and signed referral cookies.
5. Verify email registration and code delivery, password reset, Google and Apple, checkout return URLs, sign-out, and admin access in the selected instance.

Clerk sign-in creates a store account on first use or links to the single existing store record that matches the verified primary email. Orders, Circle points, and saved details use the store account ID. Admin access requires a matching Clerk-verified email on the admin allowlist.

## Existing account linked to an older Clerk user

The `clerk_identities` table allows one Clerk identity per store account. Switching
Clerk instances or deleting and recreating a Clerk user can leave an older user ID
against the same store email. Previously this made `/admin` fail before the admin
allowlist check with "The store account is already linked to another Clerk identity."

With a live Clerk secret key, the session resolver now checks the previous user ID
using the current instance's Clerk Backend API. It replaces the link only when the
incoming user's primary email is verified and matches the store email, and Clerk
returns a user-not-found 404 for the previous identity. The store account ID and all
associated data remain intact. Development keys cannot replace an existing link.
No schema migration or manual deletion of account links is needed for this recovery.

An identity that still exists in the current Clerk instance remains protected.
Network failures, invalid keys, and rate limits never authorize replacing a link.
Use separate store databases for Clerk development and production instances to keep
test accounts and production account links isolated.
