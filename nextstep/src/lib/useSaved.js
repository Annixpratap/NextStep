import { useCallback, useState } from "react";

function read(key, clean) {
  try {
    return clean(JSON.parse(localStorage.getItem(key)));
  } catch {
    return clean(null);
  }
}

// State kept in this browser only. Works without saving when storage is blocked or full.
export function useSaved(key, clean) {
  const [value, setValue] = useState(() => read(key, clean));
  const save = useCallback(
    (next) => {
      setValue(next);
      try {
        if (next == null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // The page keeps working. The choice just will not be there next time.
      }
    },
    [key],
  );
  return [value, save];
}
