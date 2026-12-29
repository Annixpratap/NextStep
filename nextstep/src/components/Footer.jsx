import { useLanguage } from "../i18n/language.js";

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="no-print mt-20 border-t border-line bg-peach/50 py-10 text-soft">
      <div className="wrap grid gap-4 md:grid-cols-2">
        <p>
          {t("NextStep is a student project, not a government website. Scheme rules change, so always confirm on the official page before you apply or pay for anything.")}
        </p>
        <p className="md:text-right">
          {t("Your answers stay in this browser. Nothing is sent to us.")}
          <br />
          <a className="link" href="https://github.com/Annixpratap/NextStep" target="_blank" rel="noreferrer">
            {t("See the code on GitHub")}
          </a>
        </p>
      </div>
    </footer>
  );
}
