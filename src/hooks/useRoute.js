import { useCallback, useEffect, useState } from 'react';

const read = () => window.location.hash.replace(/^#\/?/, '') || 'overview';

/** The page name lives in the address, so Back, refresh and bookmarks work. */
export function useRoute() {
  const [page, setPage] = useState(read);
  useEffect(() => {
    const update = () => setPage(read());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const go = useCallback((next) => {
    window.location.hash = `/${next}`;
  }, []);
  return [page, go];
}
