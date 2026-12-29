import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowDown } from "lucide-react";
import { useLanguage } from "../i18n/language.js";
import SchemeCard from "../components/SchemeCard.jsx";
import { cleanAnswers, QUESTION_GROUPS, visibleQuestions } from "../data/questions.js";
import { SECTIONS } from "../data/text.js";
import { SCHEMES, TOPICS } from "../data/schemes.js";
import { checkAll } from "../lib/eligibility.js";
import { useSaved } from "../lib/useSaved.js";

function AgeInput({ question, value, onChange }) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(value == null ? "" : String(value));
  const bad = draft !== "" && value == null && draft.length > 1;
  return (
    <div>
      <label htmlFor="q-age" className="mb-2 block font-semibold">{t(question.label)}</label>
      <div className="flex items-center gap-3">
        <input
          id="q-age" className="field !w-28" inputMode="numeric" value={draft} maxLength={3} autoComplete="off"
          aria-invalid={bad} aria-describedby={bad ? "q-age-error" : undefined}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "");
            setDraft(next);
            onChange(next === "" ? undefined : Number(next));
          }}
        />
        <span className="text-soft">{t(question.unit)}</span>
      </div>
      {bad && <p id="q-age-error" className="mt-1 text-rust">{t("Enter an age from {min} to {max}", { min: question.min, max: question.max })}</p>}
    </div>
  );
}

function Choice({ question, value, onChange }) {
  const { t } = useLanguage();
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{t(question.label)}</legend>
      {question.help && <p className="-mt-1 mb-2 text-soft">{t(question.help)}</p>}
      <div className="flex flex-wrap gap-2">
        {question.options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-11 items-center rounded-xl border-[1.5px] border-[#c9b29c] bg-white px-3.5 py-1.5 leading-snug hover:border-rust has-checked:border-rust-dark has-checked:bg-rust has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-denim"
          >
            <input
              type="radio" className="sr-only" name={question.id} value={o.value} checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {t(o.label)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Schemes() {
  const { t } = useLanguage();
  const [answers, setAnswers] = useSaved("nextstep.answers", cleanAnswers);
  const [params] = useSearchParams();
  const wanted = params.get("show");
  const [openId, setOpenId] = useState(wanted);
  const [topic, setTopic] = useState("all");
  const [formKey, setFormKey] = useState(0);
  const heading = useRef(null);

  useEffect(() => {
    if (!wanted) return;
    // Wait for the page's own scroll to top, then go to the scheme.
    // Fonts change the page height, so they have to be in first.
    let live = true;
    document.fonts.ready.then(() => {
      requestAnimationFrame(() => {
        if (live) document.getElementById(`scheme-${wanted}`)?.scrollIntoView({ block: "start", behavior: "instant" });
      });
    });
    return () => {
      live = false;
    };
  }, [wanted]);

  const questions = visibleQuestions(answers);
  const answered = questions.filter((q) => answers[q.id] != null).length;
  const groups = checkAll(answers);
  const inTopic = (r) => topic === "all" || r.scheme.topic === topic;
  const set = (id, value) => setAnswers(cleanAnswers({ ...answers, [id]: value }));

  async function goToResults() {
    await document.fonts.ready; // Fonts change the page height, so scrolling earlier would miss.
    heading.current?.scrollIntoView();
    heading.current?.focus({ preventScroll: true });
  }

  function clear() {
    setAnswers({});
    setFormKey((k) => k + 1);
  }

  return (
    <div className="wrap pb-16 pt-10 lg:pb-0">
      <h1 className="text-4xl font-bold sm:text-5xl">{t("Government schemes for you")}</h1>
      <p className="mt-3 max-w-2xl text-lg text-soft">
        {t("Answer what you can and skip the rest. The list updates as you go. Your answers stay in this browser.")}
      </p>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <form key={formKey} aria-label={t("Your details")} className="space-y-9" onSubmit={(e) => e.preventDefault()}>
          {QUESTION_GROUPS.map((group) => (
            <section key={group.title} className="space-y-6">
              <h2 className="border-b-2 border-dashed border-line pb-2 text-2xl font-bold text-rust-dark">{t(group.title)}</h2>
              {group.questions.filter((q) => questions.includes(q)).map((q) =>
                q.type === "number" ? (
                  <AgeInput key={q.id} question={q} value={answers[q.id]} onChange={(v) => set(q.id, v)} />
                ) : (
                  <Choice key={q.id} question={q} value={answers[q.id]} onChange={(v) => set(q.id, v)} />
                ),
              )}
            </section>
          ))}
          {answered > 0 && <button type="button" className="btn btn-quiet" onClick={clear}>{t("Clear my answers")}</button>}
        </form>

        <section aria-labelledby="results" className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="results" ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
                {answered === 0 ? t("All {n} schemes", { n: SCHEMES.length }) : t("{n} may fit you", { n: groups.match.length })}
              </h2>
              <p className="text-soft" role="status">
                {answered === 0 ? t("Answer a question to start sorting them.") : t("{n} of {total} questions answered", { n: answered, total: questions.length })}
              </p>
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{t("Show")}</span>
              <select className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="all">{t("All topics")}</option>
                {Object.entries(TOPICS).map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
              </select>
            </label>
          </div>

          {SECTIONS.map(({ id, title, note }) => {
            const list = groups[id].filter(inTopic);
            if (!list.length) return null;
            return (
              <div key={id} className="mt-7">
                {answered > 0 && (
                  <>
                    <h3 className="text-xl font-bold">{t(title)} <span className="font-semibold text-soft">({list.length})</span></h3>
                    <p className="mb-3 text-soft">{t(note)}</p>
                  </>
                )}
                <ul className="space-y-3">
                  {list.map((r) => (
                    <SchemeCard
                      key={r.scheme.id} result={r} open={openId === r.scheme.id}
                      onToggle={() => setOpenId(openId === r.scheme.id ? null : r.scheme.id)}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
          <p className="mt-6 text-soft">
            {t("This list covers central government schemes only. States have their own too.")}{" "}
            <a className="link" href="https://www.myscheme.gov.in/" target="_blank" rel="noreferrer">{t("Search them on myScheme")}</a>
          </p>
        </section>
      </div>

      {answered > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white p-3 lg:hidden">
          <button type="button" className="btn w-full" onClick={goToResults}>
            {t("{n} may fit you", { n: groups.match.length })} <ArrowDown size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
