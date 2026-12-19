import { formatEventDuration, formatEventTime, toEventIso } from "./eventTime";

test.each([
  ["2019-08-29T20:00:00+05:30", "2 hours"],
  ["2019-08-29T19:30:00+05:30", "1 hour 30 minutes"],
  ["2019-08-29T18:45:00+05:30", "45 minutes"],
  ["2019-08-30T19:00:00+05:30", "1 day 1 hour"],
  [null, null],
  ["invalid", null],
  ["2019-08-29T17:00:00+05:30", null],
])("formats the duration of a 6 PM event ending at %s", (end, expected) => {
  expect(formatEventDuration("2019-08-29T18:00:00+05:30", end)).toBe(expected);
});

test("saves an IST form entry and displays it after a UTC round trip", () => {
  const iso = toEventIso("2026-12-16T00:30");
  expect(iso).toBe("2026-12-15T19:00:00.000Z");
  expect(formatEventTime(iso)).toBe("16 December 2026, 12:30 AM IST");
});

test("keeps both minutes for a short event", () => {
  expect(
    formatEventTime("2026-12-16T18:30:00+05:30", "2026-12-16T13:15:00Z")
  ).toBe("16 December 2026, 6:30 PM – 6:45 PM IST");
});

test("shows both dates when an event crosses midnight in India", () => {
  expect(
    formatEventTime("2026-12-31T18:15:00Z", "2026-12-31T18:30:00Z")
  ).toBe("31 December 2026, 11:45 PM – 1 January 2027, 12:00 AM IST");
});
