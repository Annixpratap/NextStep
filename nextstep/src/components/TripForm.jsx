import { useId, useState } from "react";
import { CITIES } from "../data/cities.js";
import { REASONS } from "../data/tasks.js";
import { addDays, isISODate, todayISO } from "../lib/dates.js";

const labelFor = (city) => (city ? (city.state === "India" ? city.name : `${city.name}, ${city.state}`) : "");

function findCity(input) {
  const typed = input.trim();
  const low = typed.toLowerCase();
  const known =
    CITIES.find((c) => labelFor(c).toLowerCase() === low) ??
    (CITIES.filter((c) => c.name.toLowerCase() === low).length === 1
      ? CITIES.find((c) => c.name.toLowerCase() === low)
      : null);
  if (known) return known;
  // Any other town is fine. "Town, State" is split so map searches stay accurate.
  const [name, ...rest] = typed.split(",");
  return { name: name.trim(), state: rest.join(",").trim() || "India" };
}

export default function TripForm({ trip, onSubmit, submitLabel, onCancel }) {
  const id = useId();
  const [city, setCity] = useState(labelFor(trip?.city));
  const [date, setDate] = useState(trip?.date ?? "");
  const [reason, setReason] = useState(trip?.reason ?? "job");
  const [errors, setErrors] = useState({});

  function submit(event) {
    event.preventDefault();
    const found = findCity(city);
    const next = {};
    if (!found.name) next.city = "Type the city you are moving to";
    if (!isISODate(date)) next.date = "Pick your moving date";
    setErrors(next);
    if (next.city || next.date) {
      document.getElementById(`${id}-${next.city ? "city" : "date"}`)?.focus();
      return;
    }
    onSubmit({ city: found, date, reason });
  }

  const today = todayISO();
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-[1.3fr_1fr_1.2fr_auto] md:items-start">
      <div>
        <label htmlFor={`${id}-city`} className="mb-1 block font-semibold">Moving to</label>
        <input
          id={`${id}-city`} className="field" list={`${id}-cities`} value={city} maxLength={80} autoComplete="off"
          placeholder="City or town" onChange={(e) => setCity(e.target.value)}
          aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? `${id}-city-error` : undefined}
        />
        <datalist id={`${id}-cities`}>
          {CITIES.map((c) => <option key={labelFor(c)} value={labelFor(c)} />)}
        </datalist>
        {errors.city && <p id={`${id}-city-error`} className="mt-1 text-rust">{errors.city}</p>}
      </div>
      <div>
        <label htmlFor={`${id}-date`} className="mb-1 block font-semibold">Moving on</label>
        <input
          id={`${id}-date`} type="date" className="field" value={date} min={addDays(today, -365)} max={addDays(today, 730)}
          onChange={(e) => setDate(e.target.value)}
          aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? `${id}-date-error` : undefined}
        />
        {errors.date && <p id={`${id}-date-error`} className="mt-1 text-rust">{errors.date}</p>}
      </div>
      <div>
        <label htmlFor={`${id}-reason`} className="mb-1 block font-semibold">Why</label>
        <select id={`${id}-reason`} className="field" value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
      </div>
      <div className="flex gap-2 md:pt-[1.9rem]">
        <button className="btn flex-1 whitespace-nowrap">{submitLabel}</button>
        {onCancel && <button type="button" className="btn btn-quiet" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
