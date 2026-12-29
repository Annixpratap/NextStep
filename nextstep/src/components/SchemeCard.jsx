import { Check, ChevronDown, CircleHelp, ExternalLink, X } from "lucide-react";
import { TOPICS } from "../data/schemes.js";
import { formatDate } from "../lib/dates.js";
import { isStale } from "../lib/eligibility.js";

function Reasons({ items, Icon, color }) {
  return items.map((text) => (
    <li key={text} className="flex gap-2">
      <Icon size={19} className={`mt-1 shrink-0 ${color}`} aria-hidden="true" />
      <span>{text}</span>
    </li>
  ));
}

const Part = ({ title, children }) => (
  <div>
    <h4 className="font-semibold">{title}</h4>
    {children}
  </div>
);

export default function SchemeCard({ result, open, onToggle }) {
  const { scheme, fits, open: unknown, blocked, status } = result;
  return (
    <li id={`scheme-${scheme.id}`} className="scroll-mt-24 rounded-2xl border border-line bg-white">
      <h3>
        <button
          type="button" aria-expanded={open} aria-controls={`body-${scheme.id}`} onClick={onToggle}
          className="flex w-full items-start justify-between gap-3 rounded-2xl p-4 text-left sm:p-5"
        >
          <span>
            <span className="block font-body text-sm font-normal text-soft">{TOPICS[scheme.topic]}</span>
            <span className="block text-xl font-semibold">{scheme.name}</span>
            <span className="block font-body text-base font-normal text-soft">{scheme.short}</span>
          </span>
          <ChevronDown className={`mt-1 shrink-0 text-rust transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h3>
      {!open && status !== "match" && (
        <ul className="-mt-1 px-4 pb-4 sm:px-5">
          <Reasons items={status === "no" ? blocked.slice(0, 1) : unknown.slice(0, 1)} Icon={status === "no" ? X : CircleHelp} color={status === "no" ? "text-rust" : "text-denim"} />
        </ul>
      )}
      {open && (
        <div id={`body-${scheme.id}`} className="space-y-5 border-t border-line p-4 sm:p-5">
          <p>{scheme.about}</p>
          <ul className="space-y-1">
            <Reasons items={fits} Icon={Check} color="text-leaf" />
            <Reasons items={unknown} Icon={CircleHelp} color="text-denim" />
            <Reasons items={blocked} Icon={X} color="text-rust" />
          </ul>
          <Part title="Also check">
            <ul className="list-disc pl-5">{scheme.alsoCheck.map((t) => <li key={t}>{t}</li>)}</ul>
          </Part>
          <div className="grid gap-5 sm:grid-cols-2">
            <Part title="How to apply"><p>{scheme.how}</p></Part>
            <Part title="Keep ready">
              <ul className="list-disc pl-5">{scheme.bring.map((t) => <li key={t}>{t}</li>)}</ul>
            </Part>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <a className="btn" href={scheme.link.url} target="_blank" rel="noreferrer">
              {scheme.link.label} <ExternalLink size={17} aria-hidden="true" />
            </a>
            <p className="text-soft">
              Rules last checked {formatDate(scheme.checked, true)}.{" "}
              <a className="link" href={scheme.source.url} target="_blank" rel="noreferrer">{scheme.source.label}</a>
            </p>
          </div>
          {isStale(scheme) && (
            <p className="rounded-lg bg-peach p-3">We checked this more than 6 months ago. The rules may have changed, so read the official page first.</p>
          )}
        </div>
      )}
    </li>
  );
}
