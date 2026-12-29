import { NavLink, Link } from "react-router-dom";
import { Languages } from "lucide-react";
import { LANGUAGES, useLanguage } from "../i18n/language.js";

const item = ({ isActive }) =>
  `rounded-lg px-2 py-2.5 sm:px-3 font-semibold ${isActive ? "bg-peach text-rust-dark" : "text-soft hover:text-rust-dark"}`;

export default function Header() {
  const { t, lang, setLang } = useLanguage();
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-paper">
      <div className="wrap flex items-center justify-between gap-1 py-2 sm:gap-2">
        <Link to="/" className="font-display text-xl min-[360px]:text-2xl font-bold text-rust-dark">
          NextStep
        </Link>
        <nav aria-label={t("Main")} className="ml-auto flex text-[.95rem] sm:gap-1 sm:text-base">
          <NavLink to="/plan" className={item}>
            <span className="sm:hidden">{t("Checklist")}</span>
            <span className="hidden sm:inline">{t("Moving checklist")}</span>
          </NavLink>
          <NavLink to="/schemes" className={item}>
            <span className="sm:hidden">{t("Schemes")}</span>
            <span className="hidden sm:inline">{t("Government schemes")}</span>
          </NavLink>
        </nav>
        <label className="relative flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-semibold text-denim hover:bg-peach has-focus-visible:outline-3 has-focus-visible:outline-denim">
          <Languages size={20} aria-hidden="true" />
          <span className="hidden sm:inline">{LANGUAGES[lang]}</span>
          <span className="sr-only">{t("Language")}</span>
          <select className="language-menu absolute inset-0 w-full cursor-pointer opacity-0" value={lang} onChange={(e) => setLang(e.target.value)}>
            {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
          </select>
        </label>
      </div>
    </header>
  );
}
