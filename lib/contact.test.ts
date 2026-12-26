import { expect, test } from "vitest";
import { contactLink, isChannel } from "./contact";

test("the WhatsApp link keeps special letters in the mess name", () => {
  const link = contactLink("whatsapp", "919876543210", "Maa & Sons #1");
  expect(link).toMatch(/^https:\/\/wa\.me\/919876543210\?text=Hello/);
  expect(new URL(link).searchParams.get("text")).toBe(
    "Hello, I found Maa & Sons #1 on CampusSaathi. I study at ABES. Can I try one meal before joining?",
  );
});

test("the call link opens the phone app", () => {
  expect(contactLink("call", "+919876543210", "Any")).toBe(
    "tel:+919876543210",
  );
});

test("only whatsapp and call are channels", () => {
  expect(["whatsapp", "call", "sms", "", undefined].filter(isChannel)).toEqual([
    "whatsapp",
    "call",
  ]);
});
