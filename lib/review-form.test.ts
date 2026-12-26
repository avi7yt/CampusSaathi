import { expect, test } from "vitest";
import { checkProof, checkReview, maxProofBytes } from "./review-form";

const allowed = { messes: ["good-mess"], months: ["2026-12", "2026-11"] };

function check(changes: Record<string, string | null> = {}) {
  const form = new FormData();
  const values = {
    mess: "good-mess",
    month: "2026-12",
    taste: "5",
    hygiene: "4",
    quantity: "3",
    value: "1",
    body: "",
    ...changes,
  };
  for (const [name, value] of Object.entries(values)) {
    if (value !== null) form.set(name, value);
  }
  return checkReview(form, allowed);
}

test("a complete review passes, and the text is optional", () => {
  expect(check()).toEqual({
    review: {
      mess: "good-mess",
      month: "2026-12",
      taste: 5,
      hygiene: 4,
      quantity: 3,
      value: 1,
      body: null,
    },
    errors: null,
  });
});

test("an empty form names every missing part", () => {
  const { errors } = checkReview(new FormData(), allowed);
  expect(Object.keys(errors ?? {})).toEqual([
    "mess",
    "month",
    "taste",
    "hygiene",
    "quantity",
    "value",
    "body",
  ]);
});

test("scores outside 1 to 5 are refused", () => {
  for (const taste of ["0", "6", "-1", "4.5", "", "five", null]) {
    expect(check({ taste }).errors).toEqual({ taste: "Rate taste from 1 to 5" });
  }
});

test("a mess or month that is not in the list is refused", () => {
  expect(check({ mess: "wrong" }).errors).toHaveProperty("mess");
  expect(check({ month: "2026-08" }).errors).toHaveProperty("month");
});

test("text can have 400 characters, and a new line counts as one", () => {
  expect(check({ body: "a".repeat(400) }).errors).toBeNull();
  expect(check({ body: "a".repeat(401) }).errors).toHaveProperty("body");
  expect(check({ body: `${"a".repeat(398)}\r\nb` }).errors).toBeNull();
  expect(check({ body: "  Good dal \n" }).review?.body).toBe("Good dal");
});

test("the photo must be an image of 5 MB or less", () => {
  expect(checkProof({ type: "image/jpeg", size: maxProofBytes })).toBeUndefined();
  expect(checkProof({ type: "image/jpeg", size: maxProofBytes + 1 })).toMatch(
    "5 MB or less",
  );
  expect(checkProof({ type: "application/pdf", size: 100 })).toMatch("JPG");
  expect(checkProof({ type: "image/svg+xml", size: 100 })).toMatch("JPG");
  expect(checkProof({ type: "", size: 0 })).toMatch("Add a photo");
  expect(checkProof(null)).toMatch("Add a photo");
});
