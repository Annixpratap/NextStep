import { useId, useState } from "react";
import { useLanguage } from "../i18n/language.js";
import { CITIES } from "../data/cities.js";
import { REASONS } from "../data/tasks.js";
import { addDays, isISODate, todayISO } from "../lib/dates.js";
import { findCity } from "../lib/cities.js";

export default function TripForm({ trip, onSubmit, submitLabel, onCancel }) {
  const id = useId();
  const { t, cityLabel, cities } = useLanguage();
  const [city, setCity] = useState(trip ? cityLabel(trip.city) : "");
  const [date, setDate] = useState(trip?.date ?? "");
  const [reason, setReason] = useState(trip?.reason ?? "job");
  const [errors, setErrors] = useState({});

  function submit(event) {
    event.preventDefault();
    const found = findCity(city, cities);
    const next = {};
    if (!found.name) next.city = t("Type the city you are moving to");
    if (!isISODate(date)) next.date = t("Pick your moving date");
    setErrors(next);
    if (next.city || next.date) {
      document.getElementById(`${id}-${next.city ? "city" : "date"}`)?.focus();
      return;
    }
    onSubmit({ city: found, date, reason });
  }

  const today = todayISO();
  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[1.3fr_1fr_1.2fr_auto] md:items-start">
      <div>
        <label htmlFor={`${id}-city`} className="mb-1 block font-semibold">{t("Moving to")}</label>
        <input
          id={`${id}-city`} className="field" list={`${id}-cities`} value={city} maxLength={80} autoComplete="off"
          placeholder={t("City or town")} onChange={(e) => setCity(e.target.value)}
          aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? `${id}-city-error` : undefined}
        />
        <datalist id={`${id}-cities`}>
          {CITIES.map((c) => <option key={`${c.name}, ${c.state}`} value={cityLabel(c)} />)}
        </datalist>
        {errors.city && <p id={`${id}-city-error`} className="mt-1 text-rust">{errors.city}</p>}
      </div>
      <div>
        <label htmlFor={`${id}-date`} className="mb-1 block font-semibold">{t("Moving on")}</label>
        <input
          id={`${id}-date`} type="date" className="field" value={date} min={addDays(today, -365)} max={addDays(today, 730)}
          onChange={(e) => setDate(e.target.value)}
          aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? `${id}-date-error` : undefined}
        />
        {errors.date && <p id={`${id}-date-error`} className="mt-1 text-rust">{errors.date}</p>}
      </div>
      <div>
        <label htmlFor={`${id}-reason`} className="mb-1 block font-semibold">{t("Why")}</label>
        <select id={`${id}-reason`} className="field" value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => <option key={r.value} value={r.value}>{t(r.label)}</option>)}
        </select>
      </div>
      <div className="flex gap-2 md:pt-[1.9rem]">
        <button className="btn flex-1 whitespace-nowrap">{submitLabel}</button>
        {onCancel && <button type="button" className="btn btn-quiet" onClick={onCancel}>{t("Cancel")}</button>}
      </div>
    </form>
  );
}
