// Dates are plain "YYYY-MM-DD" text, handled in UTC so time zones never shift a day.
const DAY = 86400000;

export function toISO(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const todayISO = () => toISO(new Date());

export function isISODate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export function addDays(iso, days) {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

export function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}

// Indian languages use full month names, and the same 0-9 digits as the rest of the site.
export function formatDate(iso, withYear = false, lang = "en") {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(`${lang}-IN-u-nu-latn`, {
    day: "numeric",
    month: lang === "en" ? "short" : "long",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}
