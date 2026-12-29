import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/baloo-2/latin-600.css";
import "@fontsource/baloo-2/latin-ext-600.css";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-ext-700.css";
import "@fontsource/mukta/latin-400.css";
import "@fontsource/mukta/latin-ext-400.css";
import "@fontsource/mukta/latin-600.css";
import "@fontsource/mukta/latin-ext-600.css";
import "./index.css";
import App from "./App.jsx";
import { LanguageProvider } from "./i18n/LanguageProvider.jsx";
import { ENGLISH, firstLanguage, loadWords } from "./i18n/language.js";

function start(lang, words) {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <BrowserRouter>
        <LanguageProvider first={{ lang, words }}>
          <App />
        </LanguageProvider>
      </BrowserRouter>
    </StrictMode>,
  );
}

// Load the first language before drawing, so the page never flashes in English first.
const lang = firstLanguage();
loadWords(lang).then(
  (words) => start(lang, words),
  () => start("en", ENGLISH),
);
