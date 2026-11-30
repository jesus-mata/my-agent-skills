// Dates are ISO calendar dates, 'YYYY-MM-DD', in UTC.

const DAY_MS = 24 * 60 * 60 * 1000;

function toDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`);
}

function toIso(date) {
  return date.toISOString().slice(0, 10);
}

// Moves a date forward by one billing interval, 'month' or 'year'.
export function addPeriod(isoDate, interval = 'month') {
  const date = toDate(isoDate);
  if (interval === 'year') {
    date.setUTCFullYear(date.getUTCFullYear() + 1);
  } else {
    date.setUTCMonth(date.getUTCMonth() + 1);
  }
  return toIso(date);
}

export function daysBetween(from, to) {
  return Math.round((toDate(to) - toDate(from)) / DAY_MS);
}
