import { SCHEMES } from "../data/schemes.js";
import { daysBetween, todayISO } from "./dates.js";

export const STALE_AFTER_DAYS = 180;

// "match": every rule fits. "maybe": nothing rules it out, but something is unknown.
// "no": at least one answer rules it out.
export function checkScheme(scheme, answers, today = todayISO()) {
  const results = scheme.rules.map((rule) => rule(answers, today));
  const blocked = results.filter((r) => r.ok === false);
  const open = results.filter((r) => r.ok === null);
  const status = blocked.length ? "no" : open.length ? "maybe" : "match";
  return {
    scheme,
    status,
    fits: results.filter((r) => r.ok === true).map((r) => r.text),
    open: open.map((r) => r.text),
    blocked: blocked.map((r) => r.text),
  };
}

export function checkAll(answers, today = todayISO()) {
  const groups = { match: [], maybe: [], no: [] };
  for (const scheme of SCHEMES) {
    const result = checkScheme(scheme, answers, today);
    groups[result.status].push(result);
  }
  groups.maybe.sort((a, b) => a.open.length - b.open.length);
  return groups;
}

export const isStale = (scheme, today = todayISO()) => daysBetween(scheme.checked, today) > STALE_AFTER_DAYS;
