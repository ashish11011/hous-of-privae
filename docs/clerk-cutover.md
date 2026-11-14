# Clerk authentication setup

The storefront uses Clerk for authentication. The custom burgundy screens cover sign-in, account creation, email verification, sign-in challenges, password recovery, and the social sign-in callback.

1. Use the development keys for the selected Clerk application, `app_3LdicxoZSPuIJpMzGSUhh7DrGut`. Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `.env.local`. With CLI access to the app, run `npx -y clerk@latest link --app app_3LdicxoZSPuIJpMzGSUhh7DrGut`, then `npx -y clerk@latest env pull`.
2. Enable required email, email verification by code, and password sign-in and sign-up. Enable first and last name as optional fields so the full-name form supports single names. Configure Google and Apple for sign-in and sign-up. Use email-code Device Trust. The custom flow also handles SMS codes, authenticator codes, and backup codes when Clerk offers them.
3. Apply the Drizzle migration `0016_clerk_identities.sql` to the target database before running Clerk sign-ins. Use the corresponding production Clerk keys in the production environment.
4. Keep `GIFT_CARD_ENCRYPTION_KEY` stable. If the environment previously relied on `NEXTAUTH_SECRET` for gift cards or referrals, copy that exact value into `GIFT_CARD_ENCRYPTION_KEY` before releasing the change. This preserves existing gift card codes and signed referral cookies.
5. Verify email registration and code delivery, password reset, Google and Apple, checkout return URLs, sign-out, and admin access in the selected instance.

Clerk sign-in creates a store account on first use or links to the single existing store record that matches the verified primary email. Orders, Circle points, and saved details use the store account ID. Admin access requires a matching Clerk-verified email on the admin allowlist.
