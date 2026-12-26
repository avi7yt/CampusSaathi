import { expect, test } from "vitest";
import { checkPrice } from "./price";

test("reads a price the way people type it", () => {
  for (const typed of ["3000", "₹3,000", " 3 000 ", "Rs. 3000", "3000 rs"]) {
    expect(checkPrice(typed)).toEqual({ price: 3000, error: null });
  }
});

test("refuses anything that is not a price", () => {
  for (const typed of ["", "99", "20001", "-3000", "3000.5", "3e3", "free", null]) {
    expect(checkPrice(typed).error).toMatch(/from 100 to 20,000/);
  }
});
