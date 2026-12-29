import { createContext, useContext } from "react";

export const LanguageContext = createContext(null);
export const useLanguage = () => useContext(LanguageContext);

// Each name is written in its own script, so people can find their language from any other.
export const LANGUAGES = {
  en: "English",
  hi: "हिन्दी",
  bn: "বাংলা",
  mr: "मराठी",
  gu: "ગુજરાતી",
  ta: "தமிழ்",
  te: "తెలుగు",
};

export const ENGLISH = { text: {}, cities: {} };

// A language and its fonts download only when someone picks it.
const LOADERS = {
  hi: () => Promise.all([import("./hi.js"), import("./fonts/hi.js")]),
  bn: () => Promise.all([import("./bn.js"), import("./fonts/bn.js")]),
  mr: () => Promise.all([import("./mr.js"), import("./fonts/mr.js")]),
  gu: () => Promise.all([import("./gu.js"), import("./fonts/gu.js")]),
  ta: () => Promise.all([import("./ta.js"), import("./fonts/ta.js")]),
  te: () => Promise.all([import("./te.js"), import("./fonts/te.js")]),
};

export async function loadWords(lang) {
  if (!LOADERS[lang]) return ENGLISH;
  const [words] = await LOADERS[lang]();
  return { text: words.TEXT, cities: words.CITIES };
}

export const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (all, key) => vars[key] ?? all) : text);

// ?lang=ta in the address wins, then a saved choice, then the browser's own language.
export function pickLanguage({ saved, search = "", browser = [] }) {
  const wanted = [new URLSearchParams(search).get("lang"), saved, ...browser.map((code) => code.slice(0, 2).toLowerCase())];
  return wanted.find((code) => code && Object.hasOwn(LANGUAGES, code)) ?? "en";
}

export const LANGUAGE_KEY = "nextstep.lang";

export function firstLanguage() {
  let saved = null;
  try {
    saved = localStorage.getItem(LANGUAGE_KEY);
  } catch {
    // Storage is blocked. Use the address or browser language.
  }
  return pickLanguage({ saved, search: location.search, browser: navigator.languages ?? [] });
}
