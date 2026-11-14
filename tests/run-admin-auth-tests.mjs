import assert from "node:assert/strict";
import { build } from "esbuild";

async function load(entry) {
  const result = await build({
    entryPoints: [entry], bundle: true, write: false, platform: "node", format: "cjs",
    plugins: [{ name: "auth-fixtures", setup(build) {
      build.onResolve({ filter: /^(next\/server|@clerk\/nextjs\/server|@\/lib\/auth\/(?:store-session|clerk-account))$/ }, args => ({ path: args.path, namespace: "fixture" }));
      build.onLoad({ filter: /.*/, namespace: "fixture" }, () => ({ contents: `
        export async function getStoreSession() {
          const session = globalThis.testSession;
          return session ? { ...session, adminEmail: "adminEmail" in session ? session.adminEmail : session.email } : null;
        }
        export const getClerkStoreSession = getStoreSession;
        export const clerkMiddleware = handler => request => handler(async () => ({ userId: globalThis.testSession?.id }), request);
        export const NextResponse = {
          next: () => ({ status: 200 }),
          redirect: url => ({ status: 307, url: String(url) }),
          json: (body, options) => ({ ...options, body }),
        };
      ` }));
    } }],
  });
  const module = { exports: {} };
  new Function("module", "exports", result.outputFiles[0].text)(module, module.exports);
  return module.exports;
}

const { getOrderAdmin, requireAdmin } = await load("lib/auth/admin.ts");
const { proxy } = await load("src/proxy.ts");
process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "test-key";
process.env.CLERK_SECRET_KEY = "test-key";

const request = path => ({ url: `https://example.com${path}`, nextUrl: new URL(`https://example.com${path}`) });
for (const email of ["bishnoi11011@gmail.com", "vatskritika07@gmail.com", "Vaishnavidhamija95@gmail.com"]) {
  globalThis.testSession = { id: "user-id", email, user_type: "0" };
  assert.deepEqual(await getOrderAdmin(), { id: "user-id" });
  assert.equal((await proxy(request("/admin"))).status, 200);
  assert.equal((await proxy(request("/api/admin/products"))).status, 200);
}
for (const session of [null, { id: "other", email: "other@gmail.com", user_type: "1" }, { id: "other", email: "bishnoi11011@gmail.com.evil.com" }, { email: "bishnoi11011@gmail.com" }, { id: "other" }]) {
  globalThis.testSession = session;
  assert.equal(await getOrderAdmin(), null);
  await assert.rejects(requireAdmin, /Admin sign-in is required/);
  assert.equal((await proxy(request("/api/admin/products"))).status, 403);
  assert.equal((await proxy(request("/admin"))).status, 307);
}
globalThis.testSession = null;
const redirect = new URL((await proxy(request("/admin/orders?page=2"))).url);
assert.equal(redirect.pathname, "/auth/login");
assert.equal(redirect.searchParams.get("callbackUrl"), "/admin/orders?page=2");
globalThis.testSession = { id: "user-id", email: "bishnoi11011@gmail.com", adminEmail: null };
assert.equal(await getOrderAdmin(), null);
assert.equal((await proxy(request("/api/admin/products"))).status, 403);
globalThis.testSession.adminEmail = globalThis.testSession.email;
assert.equal((await proxy(request("/api/admin/products"))).status, 200);
console.log("Clerk admin checks passed: verified allowlist, API denial, and login redirect.");
