import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import hero from "../assets/hero.webp";
import TripForm from "../components/TripForm.jsx";
import { useLanguage } from "../i18n/language.js";
import { SCHEMES } from "../data/schemes.js";
import { cleanPlan } from "../lib/plan.js";
import { useSaved } from "../lib/useSaved.js";

const SAMPLE = ["eshram", "onorc", "pmvbry", "pmsby"].map((id) => SCHEMES.find((s) => s.id === id));

export default function Home() {
  const navigate = useNavigate();
  const { t, date, cityName } = useLanguage();
  const [plan, setPlan] = useSaved("nextstep.plan", cleanPlan);

  function start(trip) {
    setPlan({ done: [], own: [], ...trip });
    navigate("/plan");
  }

  return (
    <>
      <section className="relative overflow-hidden bg-peach">
        <div className="relative z-10 mx-auto max-w-5xl px-5 pt-10 text-center md:pt-14">
          <h1 className="text-[2.6rem] font-bold sm:text-6xl">{t("New city? Know what to do first.")}</h1>
          <p className="mx-auto mt-3 max-w-xl text-balance text-lg text-ink sm:text-xl">
            {t("Get a dated moving checklist, and find the government schemes that may fit you.")}
          </p>
        </div>
        <img
          src={hero} alt="" width="1600" height="900" fetchPriority="high"
          className="fade-top -mt-10 h-72 w-full object-cover object-bottom sm:h-96 md:-mt-28 md:h-[38rem]"
        />
      </section>

      <div className="wrap relative z-10 -mt-14">
        <div className="ticket p-5 md:px-8 md:pb-8 md:pt-5">
          <div className="mb-5 flex min-h-14 flex-wrap items-center justify-between gap-x-4 border-b-2 border-dashed border-line pb-4">
            <h2 className="text-2xl font-bold">{t("Start your checklist")}</h2>
            {plan ? (
              <Link to="/plan" className="link inline-flex items-center gap-1 py-1">
                {t("Open your {city} checklist, {date}", { city: cityName(plan.city.name), date: date(plan.date) })} <ArrowRight size={18} aria-hidden="true" />
              </Link>
            ) : (
              <p className="hidden text-soft sm:block">{t("Free, no sign-up")}</p>
            )}
          </div>
          <TripForm onSubmit={start} submitLabel={plan ? t("Start a new one") : t("Make my checklist")} />
          {plan && <p className="mt-3 text-soft">{t("A new checklist replaces the one you have.")}</p>}
        </div>
      </div>

      <section className="wrap mt-20 grid items-center gap-10 md:grid-cols-[1fr_1.15fr]">
        <div>
          <h2 className="text-4xl font-bold">{t("Which schemes fit you?")}</h2>
          <p className="mt-4 max-w-md text-lg text-soft">
            {t("Answer a few questions about your age, work and family. See which of {n} central government schemes may fit, why they fit, and where to apply.", { n: SCHEMES.length })}
          </p>
          <p className="mt-3 max-w-md text-lg text-soft">
            {t("We never ask for your name, phone number or Aadhaar.")}
          </p>
          <Link to="/schemes" className="btn mt-6">{t("Check my schemes")}</Link>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {SAMPLE.map((s) => (
            <li key={s.id}>
              <Link to={`/schemes?show=${s.id}`} className="group flex items-center justify-between gap-4 py-4">
                <span>
                  <span className="block font-display text-xl font-semibold group-hover:text-rust">{t(s.name)}</span>
                  <span className="text-soft">{t(s.short)}</span>
                </span>
                <ArrowRight className="shrink-0 text-rust" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
