import { expect, test } from "vitest";
import {
  formatMonth,
  monthBefore,
  monthsAgo,
  thisWeek,
} from "./months";

test("the month follows India time, not the server's time", () => {
  // Still 31 December in London, already 1 January in India.
  const newYear = new Date("2026-12-31T18:30:00Z");
  expect(monthsAgo(0, newYear)).toBe("2027-01");
  expect(monthsAgo(1, newYear)).toBe("2026-12");
  expect(monthsAgo(0, new Date("2026-12-31T18:29:00Z"))).toBe("2026-12");
});

test("going back from January reaches last year", () => {
  expect(monthBefore("2027-01", 1)).toBe("2026-12");
  expect(monthBefore("2027-01", 2)).toBe("2026-11");
});

test("months are written in words", () => {
  expect(formatMonth("2026-12")).toBe("December 2026");
});

test("the week starts on Monday, in India time", () => {
  expect(thisWeek(new Date("2026-12-26T12:00:00Z"))).toBe("2026-12-21");
  // Sunday evening in India, and then a minute after midnight.
  expect(thisWeek(new Date("2026-12-27T18:29:00Z"))).toBe("2026-12-21");
  expect(thisWeek(new Date("2026-12-27T18:31:00Z"))).toBe("2026-12-28");
  expect(thisWeek(new Date("2027-01-01T12:00:00Z"))).toBe("2026-12-28");
});
