import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatDate } from "../lib/dates.js";
import { fill, LANGUAGE_KEY, LanguageContext, loadWords } from "./language.js";

export function LanguageProvider({ first, children }) {
  const [{ lang, words }, setCurrent] = useState(first);
  const latest = useRef(first.lang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(async (next) => {
    latest.current = next;
    let loaded;
    try {
      loaded = await loadWords(next);
    } catch {
      return; // No connection. Stay in the current language.
    }
    if (latest.current !== next) return; // Another language was picked while this one loaded.
    setCurrent({ lang: next, words: loaded });
    try {
      localStorage.setItem(LANGUAGE_KEY, next);
    } catch {
      // The choice lasts until the page is closed.
    }
    // Drop ?lang= so a refresh keeps the new choice.
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.delete("lang");
      history.replaceState(history.state, "", url);
    }
  }, []);

  const value = useMemo(() => {
    const cityName = (name) => words.cities[name] ?? name;
    return {
      lang,
      setLang,
      cities: words.cities,
      t: (text, vars) => fill(words.text[text] ?? text, vars),
      date: (iso, withYear) => formatDate(iso, withYear, lang),
      cityName,
      cityLabel: (city) => (city.state === "India" ? cityName(city.name) : `${cityName(city.name)}, ${cityName(city.state)}`),
    };
  }, [lang, words, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
