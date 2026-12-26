import { expect, test } from "vitest";
import { isPhoto } from "./image";

const bytes = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));

test("knows real photos by their first bytes", () => {
  expect(isPhoto(bytes("\xff\xd8\xff\xe0 more"))).toBe(true);
  expect(isPhoto(bytes("\x89PNG\r\n\x1a\n"))).toBe(true);
  expect(isPhoto(bytes("RIFF1234WEBPVP8 "))).toBe(true);
});

test("refuses other files, even with a photo name", () => {
  expect(isPhoto(bytes("%PDF-1.7"))).toBe(false);
  expect(isPhoto(bytes("<svg onload=alert(1)>"))).toBe(false);
  expect(isPhoto(bytes("RIFF1234WAVEfmt "))).toBe(false);
  expect(isPhoto(new Uint8Array())).toBe(false);
});
