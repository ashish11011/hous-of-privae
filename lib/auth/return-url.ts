export function accountReturnUrl(value: string | null | undefined) {
  if (!value?.startsWith("/") || /^\/[/\\]/.test(value) || /[\\\x00-\x20\x7f]/.test(value)) return "/";
  const origin = "https://store.invalid";
  try {
    const url = new URL(value, origin);
    if (url.origin === origin && !url.pathname.startsWith("//") &&
        !/^\/(?:api|auth)(?:\/|$)/i.test(url.pathname)) {
      return url.pathname + url.search + url.hash;
    }
  } catch {
    // Invalid redirects fall back to the storefront.
  }
  return "/";
}

export function accountAuthLink(path: string, returnUrl: string, continuation = false) {
  const query = new URLSearchParams();
  if (returnUrl !== "/") query.set("callbackUrl", returnUrl);
  if (continuation) query.set("continue", "1");
  return query.size ? `${path}?${query}` : path;
}
