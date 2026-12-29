import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/language.js";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="wrap py-24 text-center">
      <h1 className="text-4xl font-bold">{t("This page does not exist")}</h1>
      <p className="mt-3 text-soft">{t("The link may be old or mistyped.")}</p>
      <Link to="/" className="btn mt-6">{t("Go to the home page")}</Link>
    </div>
  );
}
