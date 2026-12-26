/**
 * The page to open after login. A bad link could say "?next=https://fake.com",
 * so anything that is not a page on our own site becomes "/account".
 */
export function safePath(value: unknown) {
  const fallback = "/account";
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;

  try {
    // Browsers read "//fake.com" and "/\fake.com" as other websites, and so
    // does this.
    const url = new URL(value, "http://our-site.invalid");
    if (url.origin !== "http://our-site.invalid") return fallback;
    // Going back to the login pages would go round in circles.
    if (/^\/(login|auth)(\/|$)/.test(url.pathname)) return fallback;
    const path = url.pathname + url.search + url.hash;
    // "/x/..//fake.com" is ours at first, but tidies up to "//fake.com".
    return path.startsWith("//") ? fallback : path;
  } catch {
    return fallback;
  }
}
