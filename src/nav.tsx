import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export type Transition = 'smart' | 'dissolve' | 'push' | 'none';
type Nav = { slug: string; transition: Transition; go: (to: string, t?: Transition) => void };

const START = 'a1-start';
const KEY = 'around-verlauf';
const NavContext = createContext<Nav>({ slug: START, transition: 'none', go: () => {} });
const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')) || START;

/** Eigener Verlauf im sessionStorage, damit „Zurück“ auch nach dem Neuladen einen Schritt zurückgeht und nicht zum Start. */
const loadStack = (): string[] => {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as string[];
    return s[s.length - 1] === read() ? s : [read()];
  } catch {
    return [read()];
  }
};

export function NavProvider({ children }: { children: ReactNode }) {
  const [state, set] = useState<{ slug: string; transition: Transition }>({ slug: read(), transition: 'none' });
  const stack = useRef<string[]>(loadStack());
  const next = useRef<Transition>('dissolve');
  const fallback = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onHash = () => {
      clearTimeout(fallback.current);
      const slug = read(), st = stack.current;
      // Ein Schritt zurück (eigener Knopf oder Browser) kürzt den Verlauf, alles andere verlängert ihn.
      if (st.length > 1 && st[st.length - 2] === slug) st.pop();
      else if (st[st.length - 1] !== slug) st.push(slug);
      sessionStorage.setItem(KEY, JSON.stringify(st.slice(-50)));
      set({ slug, transition: next.current });
      scrollTo(0, 0);
      next.current = 'dissolve';
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((to: string, t: Transition = 'smart') => {
    const st = stack.current;
    const prev = st[st.length - 2];
    next.current = t;
    if (to === 'back' ? prev : prev === to) {
      history.back();
      // Eingebettet kann „zurück“ gesperrt sein: dann das Ziel direkt öffnen
      clearTimeout(fallback.current);
      fallback.current = window.setTimeout(() => { location.hash = '/' + prev; }, 500);
    }
    else location.hash = '/' + (to === 'back' ? START : to);
  }, []);

  return <NavContext.Provider value={{ ...state, go }}>{children}</NavContext.Provider>;
}

export const useNav = () => useContext(NavContext);
