import { expect, test } from "vitest";
import { safePath } from "./safe-path";

test("keeps pages on our own site", () => {
  for (const path of [
    "/",
    "/messes/dosa-dost-tiffins",
    "/review?mess=a&x=1",
    "/messes?q=dal%20rice#top",
  ]) {
    expect(safePath(path)).toBe(path);
  }
});

test("never leaves our site", () => {
  for (const path of [
    "https://fake.com",
    "//fake.com",
    "/\\fake.com",
    "/\t/fake.com",
    "/\n//fake.com",
    "\\\\fake.com",
    "javascript:alert(1)",
    "fake.com",
    "",
    null,
    undefined,
    ["/a", "/b"],
  ]) {
    expect(safePath(path)).toBe("/account");
  }
  // These stay on our site, but must not come out as "//fake.com".
  expect(safePath("/x/..//fake.com").startsWith("//")).toBe(false);
  expect(safePath("/.//fake.com").startsWith("//")).toBe(false);
});

test("does not go back to the login pages", () => {
  expect(safePath("/login?next=/login")).toBe("/account");
  expect(safePath("/auth/callback")).toBe("/account");
  expect(safePath("/authors")).toBe("/authors");
});
