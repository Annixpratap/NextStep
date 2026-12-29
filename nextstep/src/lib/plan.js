import { PHASES, REASONS, TASKS } from "../data/tasks.js";
import { addDays, isISODate } from "./dates.js";

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// Returns a safe plan, or null when the city or date is missing.
export function cleanPlan(raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = text(raw.city?.name, 60);
  if (!name || !isISODate(raw.date)) return null;
  const own = Array.isArray(raw.own) ? raw.own : [];
  return {
    city: { name, state: text(raw.city.state, 60) || "India" },
    date: raw.date,
    reason: REASONS.some((r) => r.value === raw.reason) ? raw.reason : "job",
    done: Array.isArray(raw.done) ? [...new Set(raw.done.filter((id) => typeof id === "string"))] : [],
    own: own
      .map((t) => ({ id: text(t?.id, 60), title: text(t?.title, 120), day: t?.day }))
      .filter((t) => t.id && t.title && Number.isInteger(t.day) && Math.abs(t.day) <= 365),
  };
}

export function buildTasks(plan, today) {
  const done = new Set(plan.done);
  const listed = TASKS.filter((t) => !t.for || t.for.includes(plan.reason)).map((t) => ({
    ...t,
    links: (t.links ?? []).map((make) => make(plan.city)),
  }));
  const own = plan.own.map((t) => ({ ...t, own: true, detail: "", links: [] }));
  return [...listed, ...own]
    .map((t) => {
      const due = addDays(plan.date, t.day);
      return { ...t, due, done: done.has(t.id), late: !done.has(t.id) && due < today };
    })
    .sort((a, b) => a.day - b.day);
}

export function groupByPhase(tasks) {
  let from = -Infinity;
  return PHASES.map((phase) => {
    const items = tasks.filter((t) => t.day > from && t.day <= phase.until);
    from = phase.until;
    return { ...phase, tasks: items };
  }).filter((phase) => phase.tasks.length);
}

const escapeICS = (value) => value.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");

// Calendar lines may be at most 75 bytes. Longer ones continue on a line that starts with a space.
function fold(line) {
  const encoder = new TextEncoder();
  const out = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 74) {
      out.push(current);
      current = " ";
      size = 1;
    }
    current += char;
    size += bytes;
  }
  return [...out, current].join("\r\n");
}

// A calendar file with one all-day event per unfinished task.
export function buildCalendar(plan, tasks, today) {
  const compact = (iso) => iso.replaceAll("-", "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NextStep//Moving checklist//EN"];
  for (const task of tasks.filter((t) => !t.done)) {
    const day = task.due < today ? today : task.due;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${task.id}-${compact(plan.date)}@nextstep`,
      `DTSTAMP:${compact(today)}T000000Z`,
      `DTSTART;VALUE=DATE:${compact(day)}`,
      `DTEND;VALUE=DATE:${compact(addDays(day, 1))}`,
      `SUMMARY:${escapeICS(task.title)}`,
      ...(task.detail ? [`DESCRIPTION:${escapeICS(task.detail)}`] : []),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
