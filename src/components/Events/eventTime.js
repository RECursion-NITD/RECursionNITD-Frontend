import formatDuration from "date-fns/formatDuration";

const timeZone = "Asia/Kolkata";
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone,
  day: "numeric",
  month: "long",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

// datetime-local inputs have no offset. Interpret them as Indian Standard Time.
export function toEventIso(value) {
  return new Date(`${value}+05:30`).toISOString();
}

// Stored durations vary across records. Use the same timestamps as the schedule.
export function formatEventDuration(start, end) {
  if (!start || !end) return null;
  const seconds = Math.floor((Date.parse(end) - Date.parse(start)) / 1000);
  if (!Number.isFinite(seconds) || seconds < 0) return null;
  if (seconds === 0) return "0 minutes";

  return formatDuration({
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  });
}

export function formatEventTime(start, end) {
  const from = new Date(start);
  if (start == null || !Number.isFinite(from.getTime())) return "Time unavailable";

  const date = dateFormatter.format(from);
  const time = timeFormatter.format(from);
  const to = new Date(end);
  if (end == null || !Number.isFinite(to.getTime())) {
    return `${date}, ${time} IST`;
  }

  const endDate = dateFormatter.format(to);
  const endTime = timeFormatter.format(to);
  return date === endDate
    ? `${date}, ${time} – ${endTime} IST`
    : `${date}, ${time} – ${endDate}, ${endTime} IST`;
}
