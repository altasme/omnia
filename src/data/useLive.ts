import { useEffect, useState } from "react";

// Starts from the prerendered value (so hydration matches) and refreshes from the live API after mount.
// `ready` stays false on the server and for the first client render, so pages can show a quiet loading state
// instead of flashing "no products" before the live catalog arrives.
export function useLive<T>(initial: T, fetcher: () => Promise<T>, deps: unknown[] = []): [T, boolean] {
  const [value, setValue] = useState(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    fetcher().then((v) => { if (on) { setValue(v); setReady(true); } }).catch(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return [value, ready];
}
