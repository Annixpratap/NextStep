import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Languages } from "lucide-react";
import { LANGUAGES, useLanguage } from "../i18n/language.js";

const item = ({ isActive }) =>
  `flex min-h-11 items-center border-b-[3px] px-1.5 pt-[3px] font-semibold transition-colors sm:px-3 ${
    isActive ? "border-rust text-rust-dark" : "border-transparent text-ink hover:text-rust"
  }`;

export default function Header() {
  const { t, lang, setLang } = useLanguage();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // At the top of the page the bar takes the colour behind it, so it reads as part of the page.
  const look = scrolled ? "bg-white shadow-[0_2px_14px_rgb(90_40_10/.12)]" : pathname === "/" ? "bg-peach" : "bg-paper";

  return (
    <header className={`no-print sticky top-0 z-30 transition-[background-color,box-shadow] duration-200 ${look}`}>
      <div className="wrap flex items-center gap-1 py-2.5 max-sm:px-4">
        <Link to="/" className="mr-auto flex min-h-11 items-center gap-2 font-display text-xl font-bold text-rust-dark sm:text-[1.65rem]">
          <svg viewBox="0 0 64 64" className="hidden size-9 min-[400px]:block" aria-hidden="true">
            <rect width="64" height="64" rx="17" className="fill-rust" />
            <path d="M14 47h12V36h12V25h12" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="50" cy="13" r="5" className="fill-sun" />
          </svg>
          NextStep
        </Link>
        <nav aria-label={t("Main")} className="flex text-[.95rem] sm:gap-2 sm:text-base">
          <NavLink to="/plan" className={item}>
            <span className="sm:hidden">{t("Checklist")}</span>
            <span className="hidden sm:inline">{t("Moving checklist")}</span>
          </NavLink>
          <NavLink to="/schemes" className={item}>
            <span className="sm:hidden">{t("Schemes")}</span>
            <span className="hidden sm:inline">{t("Government schemes")}</span>
          </NavLink>
        </nav>
        <label className="relative ml-1 flex h-11 items-center gap-1.5 rounded-full border border-[#d9b89c] bg-white px-3 font-semibold text-ink transition-colors hover:border-rust has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-denim sm:ml-4 sm:px-4">
          <Languages size={19} className="text-rust" aria-hidden="true" />
          <span className="hidden sm:inline">{LANGUAGES[lang]}</span>
          <ChevronDown size={16} className="hidden text-soft sm:block" aria-hidden="true" />
          <span className="sr-only">{t("Language")}</span>
          <select className="language-menu absolute -inset-px w-[calc(100%+2px)] cursor-pointer opacity-0" value={lang} onChange={(e) => setLang(e.target.value)}>
            {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
          </select>
        </label>
      </div>
    </header>
  );
}
