import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Home from "./pages/Home.jsx";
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

const TITLES = {
  "/": "NextStep: plan your move to a new city in India",
  "/schemes": "Government schemes that may fit you | NextStep",
  "/plan": "Your moving checklist | NextStep",
};

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = TITLES[pathname] ?? "NextStep";
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
        Skip to content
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
