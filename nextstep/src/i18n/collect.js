// Lists every English text the site can show. Used by the tests, not by the site.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CITIES } from "../data/cities.js";
import { QUESTION_GROUPS, QUESTIONS } from "../data/questions.js";
import { SCHEMES, TOPICS } from "../data/schemes.js";
import { HELPLINES, PHASES, REASONS, TASKS } from "../data/tasks.js";
import { SECTIONS, TITLES } from "../data/text.js";

const src = join(import.meta.dirname, "..");

function interfaceText() {
  const files = ["App.jsx", ...["pages", "components"].flatMap((dir) => readdirSync(join(src, dir)).map((f) => join(dir, f)))];
  return files.flatMap((file) =>
    [...readFileSync(join(src, file), "utf8").matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`)),
  );
}

// No rule looks at more than two answers, so every pair of answers reaches every reason.
function ruleText() {
  const answers = QUESTIONS.flatMap((q) =>
    (q.type === "number" ? [10, 17, 30, 48, 60, 72, 100] : q.options.map((o) => o.value)).map((v) => ({ [q.id]: v })),
  );
  const found = new Set();
  for (const a of answers)
    for (const b of answers)
      for (const today of ["2026-12-30", "2027-12-30"])
        for (const scheme of SCHEMES) for (const rule of scheme.rules) found.add(rule({ ...a, ...b }, today).text);
  return [...found];
}

export function allText() {
  const list = [
    ...Object.values(TITLES),
    ...interfaceText(),
    ...SECTIONS.flatMap((s) => [s.title, s.note]),
    ...Object.values(TOPICS),
    ...QUESTION_GROUPS.flatMap((g) => [g.title, ...g.questions.flatMap((q) => [q.label, q.help, q.unit, ...(q.options ?? []).map((o) => o.label)])]),
    ...SCHEMES.flatMap((s) => [s.name, s.short, s.about, ...s.alsoCheck, ...s.bring, s.how, s.link.label, s.source.label]),
    ...ruleText(),
    ...REASONS.map((r) => r.label),
    ...PHASES.map((p) => p.title),
    ...TASKS.flatMap((t) => [t.title, t.detail, ...(t.links ?? []).map((make) => make({ name: "X", state: "Y" }).label)]),
    ...HELPLINES.map((h) => h.label),
  ];
  return [...new Set(list.filter(Boolean))];
}

export const allPlaces = () => [...new Set(CITIES.flatMap((c) => [c.name, c.state]))];
