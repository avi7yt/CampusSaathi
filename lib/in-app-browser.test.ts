import { expect, test } from "vitest";
import { findInAppBrowser } from "./in-app-browser";

const android = "Mozilla/5.0 (Linux; Android 15; Pixel 8";
const iphone =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";

test("finds the browsers inside other apps", () => {
  expect(
    findInAppBrowser(
      `${android}; wv) AppleWebKit/537.36 Version/4.0 Chrome/131.0 Mobile Safari/537.36 Instagram 360.0`,
    ),
  ).toBe("android");
  expect(findInAppBrowser(`${iphone} Mobile/22B83 Instagram 360.0`)).toBe(
    "other",
  );
  expect(findInAppBrowser(`${iphone} Mobile/22B83`)).toBe("other");
});

test("leaves normal browsers alone", () => {
  for (const normal of [
    `${android}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36`,
    `${iphone} Version/18.1 Mobile/15E148 Safari/604.1`,
    `${iphone} CriOS/131.0 Mobile/15E148 Safari/604.1`,
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
    "",
  ]) {
    expect(findInAppBrowser(normal)).toBeNull();
  }
});
