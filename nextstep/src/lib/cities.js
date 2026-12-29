import { CITIES } from "../data/cities.js";

const same = (a, b) => a.normalize("NFC").toLowerCase() === b.normalize("NFC").toLowerCase();

// Finds a listed city typed in English or in the current language, with or without its state.
// Any other town is kept as typed. "Town, State" is split so map searches stay accurate.
export function findCity(input, names = {}) {
  const typed = input.trim();
  const local = (name) => names[name] ?? name;
  const full = CITIES.find(
    (c) => same(typed, `${c.name}, ${c.state}`) || same(typed, `${local(c.name)}, ${local(c.state)}`),
  );
  if (full) return full;
  const byName = CITIES.filter((c) => same(typed, c.name) || same(typed, local(c.name)));
  if (byName.length === 1) return byName[0];
  const [name, ...rest] = typed.split(",");
  return { name: name.trim(), state: rest.join(",").trim() || "India" };
}
