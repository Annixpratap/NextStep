import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, Check, ExternalLink, Pencil, Printer, Trash2 } from "lucide-react";
import { useLanguage } from "../i18n/language.js";
import TripForm from "../components/TripForm.jsx";
import { HELPLINES } from "../data/tasks.js";
import { daysBetween, isISODate, todayISO } from "../lib/dates.js";
import { buildCalendar, buildTasks, cleanPlan, groupByPhase } from "../lib/plan.js";
import { useSaved } from "../lib/useSaved.js";

function countdown(date, today, t) {
  const days = daysBetween(today, date);
  if (days === 0) return t("You move today");
  if (days > 0) return days === 1 ? t("1 day to go") : t("{n} days to go", { n: days });
  return days === -1 ? t("You moved yesterday") : t("You moved {n} days ago", { n: -days });
}

function Task({ task, city, onToggle, onRemove }) {
  const { t, date } = useLanguage();
  const title = task.own ? task.title : t(task.title);
  return (
    <li className="print-keep relative flex gap-4 py-3.5 not-last:before:absolute not-last:before:-bottom-4 not-last:before:left-[.8rem] not-last:before:top-5 not-last:before:w-0.5 not-last:before:bg-sun">
      <label className="relative z-10 -m-2 h-11 w-11 shrink-0 p-2">
        <input type="checkbox" className="peer sr-only" checked={task.done} onChange={onToggle} />
        <span className="sr-only">{title}</span>
        <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full border-2 border-rust bg-white text-transparent peer-checked:border-leaf peer-checked:bg-leaf peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-denim">
          <Check size={17} strokeWidth={3} />
        </span>
      </label>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className={`font-body text-lg font-semibold [text-wrap:wrap] [overflow-wrap:anywhere] ${task.done ? "text-soft line-through" : ""}`}>{title}</h3>
          <p className={`sm:whitespace-nowrap text-[.95rem] ${task.late ? "font-semibold text-rust" : "text-soft"}`}>
            {task.late ? t("Was due {date}", { date: date(task.due) }) : t("By {date}", { date: date(task.due) })}
          </p>
        </div>
        {!task.done && (
          <>
            {task.detail && <p className="max-w-2xl text-soft">{t(task.detail)}</p>}
            {(task.links.length > 0 || task.to) && (
              <p className="no-print mt-0.5 flex flex-wrap gap-x-5">
                {task.to && <Link className="link py-1" to={task.to}>{task.to.includes("show") ? t("See the scheme") : t("Check schemes")}</Link>}
                {task.links.map((l) => (
                  <a key={l.url} className="link py-1" href={l.url} target="_blank" rel="noreferrer">
                    {t(l.label, { city })} <ExternalLink size={14} className="inline" aria-hidden="true" />
                  </a>
                ))}
              </p>
            )}
          </>
        )}
      </div>
      {onRemove && (
        <button type="button" className="no-print grid h-11 w-11 shrink-0 place-items-center rounded-lg text-soft hover:text-rust" onClick={onRemove} aria-label={t("Delete {task}", { task: title })}>
          <Trash2 size={19} />
        </button>
      )}
    </li>
  );
}

function AddTask({ onAdd }) {
  const { t } = useLanguage();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    if (!title.trim() || !isISODate(date)) return setError(t("Add what you need to do and a date"));
    const problem = onAdd(title.trim(), date);
    setError(problem ?? "");
    if (!problem) { setTitle(""); setDate(""); }
  }
  return (
    <form onSubmit={submit} noValidate className="no-print mt-10 rounded-2xl bg-peach/60 p-5">
      <h2 className="mb-3 text-xl font-bold">{t("Add your own task")}</h2>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-56 flex-1"><span className="mb-1 block font-semibold">{t("What")}</span>
          <input className="field" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} /></label>
        <label><span className="mb-1 block font-semibold">{t("By")}</span>
          <input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <button className="btn">{t("Add task")}</button>
      </div>
      {error && <p role="alert" className="mt-2 text-rust-dark">{error}</p>}
    </form>
  );
}

export default function Plan() {
  const { t, date, cityName } = useLanguage();
  const [plan, setPlan] = useSaved("nextstep.plan", cleanPlan);
  const [editing, setEditing] = useState(false);
  const [asking, setAsking] = useState(false);

  if (!plan) {
    return (
      <div className="wrap pt-10">
        <h1 className="text-4xl font-bold sm:text-5xl">{t("Your moving checklist")}</h1>
        <p className="mt-3 max-w-2xl text-lg text-soft">
          {t("Tell us where and when. You get a list of what to do before you leave, in your first week, and after.")}
        </p>
        <div className="mt-8 rounded-2xl border border-line bg-white p-5 md:p-7">
          <TripForm submitLabel={t("Make my checklist")} onSubmit={(trip) => setPlan({ ...trip, done: [], own: [] })} />
        </div>
      </div>
    );
  }

  const today = todayISO();
  const tasks = buildTasks(plan, today);
  const doneCount = tasks.filter((t) => t.done).length;
  const next = tasks.find((t) => !t.done);

  const words = (task) => (task.own ? task : { ...task, title: t(task.title), detail: t(task.detail) });

  const toggle = (id) =>
    setPlan({ ...plan, done: plan.done.includes(id) ? plan.done.filter((d) => d !== id) : [...plan.done, id] });

  function add(title, due) {
    const day = daysBetween(plan.date, due);
    if (Math.abs(day) > 365) return t("Pick a date within a year of your move");
    setPlan({ ...plan, own: [...plan.own, { id: `own-${Date.now()}`, title, day }] });
    return null;
  }

  function update(trip) {
    // Tasks people added keep their own dates when the moving date changes.
    const shift = daysBetween(trip.date, plan.date);
    setPlan(cleanPlan({ ...plan, ...trip, own: plan.own.map((o) => ({ ...o, day: Math.max(-365, Math.min(365, o.day + shift)) })) }));
    setEditing(false);
  }

  function download() {
    const file = new Blob([buildCalendar(plan, tasks.map(words), today)], { type: "text/calendar" });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = "moving-checklist.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="wrap pt-8">
      <div className="ticket p-5 md:px-8 md:py-6 [--cut:50%]">
        {editing ? (
          <TripForm trip={plan} submitLabel={t("Save")} onSubmit={update} onCancel={() => setEditing(false)} />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="min-w-0">
              <h1 className="text-4xl font-bold [overflow-wrap:anywhere] sm:text-5xl">{t("Moving to {city}", { city: cityName(plan.city.name) })}</h1>
              <p className="mt-1 text-lg text-soft">
                {date(plan.date, true)}, <span className="font-semibold text-rust-dark">{countdown(plan.date, today, t)}</span>
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button type="button" className="btn btn-quiet !px-4" onClick={() => setEditing(true)}><Pencil size={17} aria-hidden="true" /> {t("Edit")}</button>
              <button type="button" className="btn btn-quiet !px-4" onClick={download}><CalendarPlus size={17} aria-hidden="true" /> {t("Add to calendar")}</button>
              <button type="button" className="btn btn-quiet !px-4" onClick={() => window.print()}><Printer size={17} aria-hidden="true" /> {t("Print")}</button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div>
          <div role="status">
            <p className="text-lg">
              <strong>{t("{n} of {total} done.", { n: doneCount, total: tasks.length })}</strong> {next ? t("Next: {task}.", { task: words(next).title }) : t("You have finished everything.")}
            </p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div className="h-full rounded-full bg-leaf transition-[width]" style={{ width: `${(doneCount / tasks.length) * 100}%` }} />
          </div>

          {groupByPhase(tasks).map((phase) => (
            <section key={phase.id} className="mt-9">
              <h2 className="text-2xl font-bold text-rust-dark">{t(phase.title)}</h2>
              <ul className="mt-1">
                {phase.tasks.map((task) => (
                  <Task
                    key={task.id} task={task} city={cityName(plan.city.name)} onToggle={() => toggle(task.id)}
                    onRemove={task.own ? () => setPlan({ ...plan, own: plan.own.filter((o) => o.id !== task.id), done: plan.done.filter((d) => d !== task.id) }) : undefined}
                  />
                ))}
              </ul>
            </section>
          ))}
          <AddTask onAdd={add} />
          <div className="no-print mt-6">
            {asking ? (
              <div className="flex flex-wrap items-center gap-3">
                <p>{t("Delete this checklist and everything you ticked?")}</p>
                <button type="button" className="btn" onClick={() => { setPlan(null); setAsking(false); }}>{t("Delete checklist")}</button>
                <button type="button" className="btn btn-quiet" onClick={() => setAsking(false)}>{t("Keep it")}</button>
              </div>
            ) : (
              <button type="button" className="link py-2" onClick={() => setAsking(true)}>{t("Delete this checklist")}</button>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24">
          <h2 className="text-xl font-bold">{t("Numbers to save")}</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {HELPLINES.map((h) => (
              <li key={h.number}>
                <a href={`tel:${h.number}`} className="flex items-baseline justify-between gap-3 py-2.5 hover:text-rust">
                  <span>{t(h.label)}</span>
                  <span className="font-display text-xl font-bold text-rust-dark">{h.number}</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
