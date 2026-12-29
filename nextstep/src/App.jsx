import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { TITLES } from "./data/text.js";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Home from "./pages/Home.jsx";
import { useLanguage } from "./i18n/language.js";
import NotFound from "./pages/NotFound.jsx";
import Plan from "./pages/Plan.jsx";
import Schemes from "./pages/Schemes.jsx";

// Addresses from the first version of the site, so old links still land somewhere useful.
const MOVED = {
  "/governmentPolicies": "/schemes",
  "/healthCareSearch": "/plan",
  "/jobListings": "/plan",
  "/employers": "/plan",
  "/institute": "/schemes",
  "/login": "/",
  "/signup": "/",
  "/profile": "/",
  "/forgotPassword": "/",
};

export default function App() {
  const { pathname } = useLocation();
  const { t } = useLanguage();
  useEffect(() => {
    document.title = t(TITLES[pathname] ?? "NextStep");
  }, [pathname, t]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
        {t("Skip to content")}
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/schemes" element={<Schemes />} />
          <Route path="/plan" element={<Plan />} />
          {Object.entries(MOVED).map(([from, to]) => (
            <Route key={from} path={from} element={<Navigate to={to} replace />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
