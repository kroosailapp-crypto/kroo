// Regatta dates are stored as MM/DD/YYYY text. `date` is the first day and the
// optional `end_date` the last day of a multi-day regatta (empty = one day).

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function parseRegattaDate(str) {
  if (!str) return null;
  const [m, d, y] = String(str).split("/");
  if (!m || !d || !y) return null;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  return isNaN(date) ? null : date;
}

export function buildDateString(month, day, year) {
  if (!month && !day && !year) return null;
  return [month, day, year].join("/");
}

// A real calendar date? (rejects 13/45/2026, 2/30/2026, ...)
export function isValidDateParts(month, day, year) {
  if (!/^\d{1,2}$/.test(month) || !/^\d{1,2}$/.test(day) || !/^\d{4}$/.test(year)) return false;
  const d = new Date(Number(year), Number(month) - 1, Number(day));
  return d.getFullYear() === Number(year) && d.getMonth() === Number(month) - 1 && d.getDate() === Number(day);
}

// Last day of the regatta (the start date for one-day regattas)
export function regattaEnd(regatta) {
  return parseRegattaDate(regatta?.end_date) || parseRegattaDate(regatta?.date);
}

// Still to come or underway today. Regattas without a date count as upcoming.
export function isUpcomingRegatta(regatta, today) {
  const t = today ? new Date(today) : new Date();
  t.setHours(0, 0, 0, 0);
  const end = regattaEnd(regatta);
  return !end || end >= t;
}

// Sort key: first day, soonest first, undated last
export function regattaStartTime(regatta) {
  const d = parseRegattaDate(regatta?.date);
  return d ? d.getTime() : Infinity;
}

// "June 13, 2026" | "June 13–14, 2026" | "June 30 – July 2, 2026" | "Dec 30, 2026 – Jan 2, 2027"
export function formatRegattaRange(regatta, { short = false } = {}) {
  if (!regatta?.date) return "";
  const start = parseRegattaDate(regatta.date);
  if (!start) return regatta.date;
  const month = (d) => (short ? MONTHS[d.getMonth()].slice(0, 3) : MONTHS[d.getMonth()]);
  const end = parseRegattaDate(regatta.end_date);
  if (!end || end <= start) return `${month(start)} ${start.getDate()}, ${start.getFullYear()}`;
  if (start.getFullYear() !== end.getFullYear()) {
    return `${month(start)} ${start.getDate()}, ${start.getFullYear()} – ${month(end)} ${end.getDate()}, ${end.getFullYear()}`;
  }
  if (start.getMonth() !== end.getMonth()) {
    return `${month(start)} ${start.getDate()} – ${month(end)} ${end.getDate()}, ${end.getFullYear()}`;
  }
  return `${month(start)} ${start.getDate()}–${end.getDate()}, ${end.getFullYear()}`;
}

// Upcoming (incl. underway) first, soonest first; then past, most recent first;
// undated last.
export function sortRegattas(list) {
  return [...list].sort((a, b) => {
    const sa = regattaStartTime(a);
    const sb = regattaStartTime(b);
    if (sa === Infinity && sb === Infinity) return 0;
    if (sa === Infinity) return 1;
    if (sb === Infinity) return -1;
    const aUp = isUpcomingRegatta(a);
    const bUp = isUpcomingRegatta(b);
    if (aUp && !bUp) return -1;
    if (!aUp && bUp) return 1;
    return aUp ? sa - sb : sb - sa;
  });
}
