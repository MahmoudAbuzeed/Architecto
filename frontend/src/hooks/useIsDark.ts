import { useEffect, useState } from 'react';

/**
 * Tracks whether the app is in dark mode by observing the `dark` class the
 * theme store toggles on <html>. Observing the DOM (instead of reading the
 * store) also covers the store's `system` mode media-query listener without
 * duplicating its resolution logic.
 */
export function useIsDark(): boolean {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  return isDark;
}
