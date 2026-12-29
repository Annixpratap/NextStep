import { describe, expect, it } from "vitest";
import { CITIES } from "../data/cities.js";
import { cleanAnswers, QUESTIONS, visibleQuestions } from "../data/questions.js";
import { SCHEMES, TOPICS } from "../data/schemes.js";
import { TASKS } from "../data/tasks.js";
import { allPlaces, allText } from "../i18n/collect.js";
import { fill, LANGUAGES, loadWords, pickLanguage } from "../i18n/language.js";
import { findCity } from "./cities.js";
import { addDays, daysBetween, isISODate } from "./dates.js";
import { checkAll, checkScheme, isStale } from "./eligibility.js";
import { buildCalendar, buildTasks, cleanPlan, groupByPhase } from "./plan.js";

const TODAY = "2026-12-30";
const get = (id) => SCHEMES.find((s) => s.id === id);
const status = (id, answers, today = TODAY) => checkScheme(get(id), answers, today).status;

const worker = {
  age: 28, study: "none", work: "informal", pf: "never", monthlyIncome: "0-15000", taxpayer: "no",
  familyIncome: "300000", govtJob: "no", ownsHouse: "no", rationCard: "yes", bankAccount: "yes",
};

describe("scheme data", () => {
  it("has unique ids, known topics, https links and a real check date", () => {
    expect(new Set(SCHEMES.map((s) => s.id)).size).toBe(SCHEMES.length);
    for (const s of SCHEMES) {
      expect(TOPICS[s.topic], s.id).toBeTruthy();
      expect(s.link.url).toMatch(/^https:\/\//);
      expect(s.source.url).toMatch(/^https:\/\//);
      expect(isISODate(s.checked)).toBe(true);
      expect(s.rules.length).toBeGreaterThan(0);
    }
  });
  it("rules nothing out and promises nothing before any answer", () => {
    const groups = checkAll({}, TODAY);
    expect(groups.match).toHaveLength(0);
    expect(groups.no).toHaveLength(0);
    expect(groups.maybe).toHaveLength(SCHEMES.length);
  });
  it("gives a text reason for every possible answer", () => {
    for (const q of QUESTIONS) {
      const values = q.type === "number" ? [10, 15, 17, 18, 40, 41, 59, 60, 70, 71] : q.options.map((o) => o.value);
      for (const v of values)
        for (const s of SCHEMES)
          for (const rule of s.rules) {
            const r = rule({ [q.id]: v }, TODAY);
            expect([true, false, null]).toContain(r.ok);
            expect(r.text.length).toBeGreaterThan(5);
          }
    }
  });
});

describe("rules at their limits", () => {
  const ages = [
    ["apy", 17, "no"], ["apy", 18, "match"], ["apy", 40, "match"], ["apy", 41, "no"],
    ["pmsym", 40, "match"], ["pmsym", 41, "no"],
    ["pmjjby", 50, "match"], ["pmjjby", 51, "no"],
    ["pmsby", 70, "match"], ["pmsby", 71, "no"],
    ["eshram", 15, "no"], ["eshram", 16, "match"], ["eshram", 59, "match"], ["eshram", 60, "maybe"],
    ["pmkvy", 14, "no"], ["pmkvy", 45, "match"], ["pmkvy", 59, "match"], ["pmkvy", 60, "no"],
    ["pmis", 17, "no"], ["pmis", 25, "match"], ["pmis", 26, "no"],
    ["pmjay", 69, "maybe"], ["pmjay", 70, "match"],
  ];
  it.each(ages)("%s at age %i is %s", (id, age, expected) => {
    expect(status(id, { ...worker, age })).toBe(expected);
  });

  const incomes = [
    ["pmis", "1200000", "match"], ["pmis", "above", "no"],
    ["pmay", "900000", "match"], ["pmay", "1200000", "no"],
  ];
  it.each(incomes)("%s with family income %s is %s", (id, familyIncome, expected) => {
    expect(status(id, { ...worker, age: 20, familyIncome })).toBe(expected);
  });

  it("limits PM-SYM to ₹15,000 a month and non-taxpayers without PF", () => {
    expect(status("pmsym", { ...worker, monthlyIncome: "15001-100000" })).toBe("no");
    expect(status("pmsym", { ...worker, taxpayer: "yes" })).toBe("no");
    expect(status("pmsym", { ...worker, pf: "current" })).toBe("no");
    expect(status("pmsym", { ...worker, pf: "past" })).toBe("maybe");
  });
  it("handles the first PF job and its closing date", () => {
    const base = { monthlyIncome: "15001-100000" };
    expect(status("pmvbry", { ...base, pf: "first" })).toBe("match");
    expect(status("pmvbry", { ...base, pf: "current" })).toBe("no");
    expect(status("pmvbry", { ...base, pf: "never" }, "2027-07-31")).toBe("maybe");
    expect(status("pmvbry", { ...base, pf: "never" }, "2027-08-01")).toBe("no");
    expect(status("pmvbry", { ...base, pf: "first" }, "2027-08-01")).toBe("match");
    expect(status("pmvbry", { pf: "first", monthlyIncome: "100001+" })).toBe("no");
  });
  it("treats a missing bank account as something to fix, and offers Jan Dhan", () => {
    const a = { ...worker, bankAccount: "no" };
    expect(status("apy", a)).toBe("maybe");
    expect(status("jandhan", a)).toBe("match");
    expect(status("jandhan", worker)).toBe("no");
  });
  it("covers student schemes", () => {
    const a = { age: 18, study: "first", topMarks: "yes", familyIncome: "450000" };
    expect(status("csss", a)).toBe("match");
    expect(status("csss", { ...a, topMarks: "unsure" })).toBe("maybe");
    expect(status("csss", { ...a, familyIncome: "600000" })).toBe("no");
    expect(status("vidyalaxmi", { ...a, familyIncome: "above" })).toBe("match");
    expect(status("nats", { study: "recent" })).toBe("match");
    expect(status("nats", { study: "final" })).toBe("maybe");
  });
  it("covers vendor, craft, ration and house rules", () => {
    expect(status("svanidhi", { work: "vendor" })).toBe("match");
    expect(status("svanidhi", worker)).toBe("no");
    expect(status("vishwakarma", { ...worker, work: "artisan" })).toBe("match");
    expect(status("vishwakarma", { ...worker, work: "artisan", govtJob: "yes" })).toBe("no");
    expect(status("onorc", { rationCard: "unsure" })).toBe("maybe");
    expect(status("pmay", { ...worker, ownsHouse: "yes" })).toBe("no");
  });
  it("flags rules checked more than 180 days ago", () => {
    const s = { checked: "2026-01-01" };
    expect(isStale(s, addDays("2026-01-01", 180))).toBe(false);
    expect(isStale(s, addDays("2026-01-01", 181))).toBe(true);
  });
});

describe("answers", () => {
  it("drops anything invalid or hidden", () => {
    expect(cleanAnswers(null)).toEqual({});
    expect(cleanAnswers({ age: "28", work: "pilot", pf: "never", x: 1 })).toEqual({ age: 28, pf: "never" });
    expect(cleanAnswers({ age: 5 })).toEqual({});
    expect(cleanAnswers({ age: 22.5 })).toEqual({});
    expect(cleanAnswers({ study: "none", topMarks: "yes" })).toEqual({ study: "none" });
  });
  it("asks about marks only for first-year students", () => {
    const ids = (a) => visibleQuestions(a).map((q) => q.id);
    expect(ids({})).not.toContain("topMarks");
    expect(ids({ study: "first" })).toContain("topMarks");
  });
});

describe("plan", () => {
  const plan = cleanPlan({ city: { name: "Pune", state: "Maharashtra" }, date: "2027-03-01", reason: "search", done: ["cash"], own: [{ id: "own-1", title: "Buy, a fan; now", day: 2 }] });

  it("rejects a broken plan and repairs a partly broken one", () => {
    expect(cleanPlan(null)).toBeNull();
    expect(cleanPlan({ city: { name: "Pune" }, date: "2027-02-30" })).toBeNull();
    expect(cleanPlan({ city: { name: " " }, date: "2027-02-03" })).toBeNull();
    const fixed = cleanPlan({ city: { name: "Pune" }, date: "2027-02-03", reason: "zzz", done: "no", own: [{ title: "x" }] });
    expect(fixed).toEqual({ city: { name: "Pune", state: "India" }, date: "2027-02-03", reason: "job", done: [], own: [] });
  });
  it("works out due dates across months and leap years", () => {
    expect(addDays("2027-03-01", -14)).toBe("2027-02-15");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3);
  });
  it("shows only tasks for the reason, with city links", () => {
    const tasks = buildTasks(plan, TODAY);
    const ids = tasks.map((t) => t.id);
    expect(ids).toContain("jobs-online");
    expect(ids).toContain("own-1");
    expect(ids).not.toContain("admission");
    expect(tasks.find((t) => t.id === "jobs-online").links[1].url).toBe("https://www.naukri.com/jobs-in-pune");
    expect(tasks.find((t) => t.id === "clinic").links[0].url).toContain("Pune%2C%20Maharashtra");
  });
  it("marks late tasks only when they are not done", () => {
    const tasks = buildTasks(plan, "2027-02-27");
    expect(tasks.find((t) => t.id === "documents").late).toBe(true);
    expect(tasks.find((t) => t.id === "cash")).toMatchObject({ done: true, late: false });
    expect(tasks.find((t) => t.id === "arrive").late).toBe(false);
  });
  it("puts every task in exactly one phase", () => {
    const tasks = buildTasks(plan, TODAY);
    const grouped = groupByPhase(tasks).flatMap((p) => p.tasks);
    expect(grouped).toHaveLength(tasks.length);
  });
  it("makes a valid calendar without finished tasks", () => {
    const tasks = buildTasks(plan, TODAY);
    const file = buildCalendar(plan, tasks, TODAY);
    expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(tasks.length - 1);
    expect(file).toContain("SUMMARY:Buy\\, a fan\\; now");
    expect(file).toContain("DTSTART;VALUE=DATE:20270301");
    for (const line of file.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
  it("only links tasks to schemes that exist", () => {
    expect(new Set(TASKS.map((t) => t.id)).size).toBe(TASKS.length);
    for (const t of TASKS.filter((x) => x.to?.includes("show=")))
      expect(get(t.to.split("show=")[1]), t.id).toBeTruthy();
  });
  it("has no repeated city", () => {
    const keys = CITIES.map((c) => `${c.name}|${c.state}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("languages", () => {
  const text = allText();
  const places = allPlaces();
  const codes = Object.keys(LANGUAGES).filter((code) => code !== "en");
  const slots = (s) => (s.match(/\{\w+\}/g) ?? []).sort();
  const numbers = (s) => (s.match(/\d[\d,.]*\d|\d/g) ?? []).sort();

  it.each(codes)("%s has every text and place, with the same numbers and blanks", async (code) => {
    const words = await loadWords(code);
    for (const s of text) {
      expect(words.text[s], s).toBeTruthy();
      expect(slots(words.text[s]), s).toEqual(slots(s));
      expect(numbers(words.text[s]), s).toEqual(numbers(s));
    }
    for (const place of places) expect(words.cities[place], place).toBeTruthy();
    expect(Object.keys(words.text).filter((key) => !text.includes(key))).toEqual([]);
  });
  it.each(codes)("%s finds a city typed in its own script", async (code) => {
    const { cities } = await loadWords(code);
    expect(findCity(cities.Pune, cities)).toEqual({ name: "Pune", state: "Maharashtra" });
    expect(findCity(`${cities.Udaipur}, ${cities.Rajasthan}`, cities)).toEqual({ name: "Udaipur", state: "Rajasthan" });
  });
  it("keeps unlisted towns and asks nothing of repeated names", () => {
    expect(findCity("pune")).toEqual({ name: "Pune", state: "Maharashtra" });
    expect(findCity("Bhuj, Gujarat")).toEqual({ name: "Bhuj", state: "Gujarat" });
    expect(findCity("Udaipur")).toEqual({ name: "Udaipur", state: "India" });
  });
  it("picks the address first, then the saved choice, then the browser", () => {
    expect(pickLanguage({ search: "?lang=ta", saved: "hi", browser: ["en-IN"] })).toBe("ta");
    expect(pickLanguage({ search: "?lang=xx", saved: "hi" })).toBe("hi");
    expect(pickLanguage({ saved: "toString", browser: ["fr-FR", "mr-IN", "en"] })).toBe("mr");
    expect(pickLanguage({ browser: ["fr"] })).toBe("en");
  });
  it("fills blanks", () => {
    expect(fill("{n} of {total}, {x}", { n: 0, total: 3 })).toBe("0 of 3, {x}");
  });
});
