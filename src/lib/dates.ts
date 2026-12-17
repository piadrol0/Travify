/** All dates are plain calendar dates (YYYY-MM-DD) handled in UTC. */
const DAY = 86_400_000;

export const isISODate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value);

export const toISO = (time: number) => new Date(time).toISOString().slice(0, 10);

export const addDays = (iso: string, days: number) => toISO(Date.parse(iso) + days * DAY);

export const nightsBetween = (start: string, end: string) => Math.round((Date.parse(end) - Date.parse(start)) / DAY);

const long = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDate = (iso: string) => long.format(new Date(iso));

/** Formats a database timestamp (seconds since 1970). */
export const formatTimestamp = (seconds: number) => long.format(new Date(seconds * 1000));

export const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Every month (1-12) touched by a date range. */
export function monthsInRange(start: string, end: string) {
  const months = new Set<number>();
  const last = new Date(end);
  const cursor = new Date(`${start.slice(0, 7)}-01`);
  while (cursor <= last && months.size < 12) {
    months.add(cursor.getUTCMonth() + 1);
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return [...months];
}

/** Turns [5,6,7,9] into "May to July and September". Wraps around the year end. */
export function describeMonths(months: number[]) {
  const set = new Set(months);
  if (set.size === 0) return "";
  if (set.size === 12) return "All year";
  const ranges: string[] = [];
  for (let m = 1; m <= 12; m++) {
    const previous = m === 1 ? 12 : m - 1;
    if (!set.has(m) || set.has(previous)) continue;
    let end = m;
    while (set.has((end % 12) + 1)) end = (end % 12) + 1;
    ranges.push(end === m ? monthNames[m - 1] : `${monthNames[m - 1]} to ${monthNames[end - 1]}`);
  }
  return new Intl.ListFormat("en-GB").format(ranges);
}
