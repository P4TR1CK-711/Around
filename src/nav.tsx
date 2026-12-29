import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { enterPersona, personas, restoreOwn } from './lib/personas';
import { nachOben } from './lib/scroll';
import { getState, update, type PersonaId } from './lib/store';

export type Transition = 'smart' | 'dissolve' | 'push' | 'none';
type Ort = { slug: string; transition: Transition; pos: number };
type Nav = Ort & {
  go: (to: string, t?: Transition) => void;
  /** Den Prototyp als Beispielperson ansehen, immer ab deren Startseite. */
  als: (id: PersonaId) => void;
};

const START = 'a1-start';
const KEY = 'around-verlauf';
/** Zu jeder Stelle im Verlauf die Person, die dort zu sehen war */
const KEY_WER = 'around-verlauf-wer';
const NavContext = createContext<Nav>({ slug: START, transition: 'none', pos: 0, go: () => {}, als: () => {} });
const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')) || START;

/**
 * Jeder Eintrag im Browser-Verlauf kennt seine Stelle (`n`) und wer dort zu sehen war (`wer`).
 * So zeigt „Zurück“ nie den Screen der einen Person mit den Daten der anderen.
 */
type Wer = { persona: PersonaId | ''; activeId: string; proposalId: string; offerId: string; offerPersonId: string };
/** `schritt`: Schritte innerhalb eines Screens (Angebot erstellen) sind eigene Einträge an derselben Stelle. */
type Eintrag = { n?: number; wer?: Wer; schritt?: number };
const eintrag = () => (history.state ?? {}) as Eintrag;
const jetzt = (): Wer => {
  const { persona, activeId, proposalId, offerId, offerPersonId } = getState();
  return { persona, activeId, proposalId, offerId, offerPersonId };
};
/** Start, Anmeldung und Auswahl gehören zu keiner Person. */
const neutral = (slug: string) => /^(a\d|p1)/.test(slug);

function zeigeWieder(slug: string, wer?: Wer) {
  const s = getState();
  if (!wer || s.loggedOut || neutral(slug) || wer.persona === s.persona) return;
  const { persona, ...rest } = wer;
  if (!persona) restoreOwn(() => true);
  else {
    enterPersona(persona);
    update(rest);
  }
}

/** Verlauf im sessionStorage, damit „Zurück“ auch nach dem Neuladen einen Schritt zurückgeht und nicht zum Start. */
const loadStack = (): string[] => {
  try {
    const st = JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as string[], n = eintrag().n;
    return n !== undefined && st[n] === read() ? st : [read()];
  } catch {
    return [read()];
  }
};

const loadWer = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY_WER) ?? '[]') as (string | undefined)[];
  } catch {
    return [];
  }
};

export function NavProvider({ children }: { children: ReactNode }) {
  const stack = useRef<string[]>([]);
  const wers = useRef<(string | undefined)[]>([]);
  const pos = useRef(-1);
  if (pos.current < 0) {
    stack.current = loadStack();
    wers.current = loadWer();
    pos.current = stack.current.length > 1 ? eintrag().n! : 0;
  }
  const [state, set] = useState<Ort>({ slug: read(), transition: 'none', pos: pos.current });
  const next = useRef<Transition>('dissolve');
  const fallback = useRef<number | undefined>(undefined);

  const zeige = useCallback(() => {
    clearTimeout(fallback.current);
    const slug = read(), { n, wer } = eintrag(), st = stack.current;
    if (n === pos.current && st[n] === slug) return;
    if (n === undefined) {
      pos.current += 1;
      stack.current = [...st.slice(0, pos.current), slug];
      history.replaceState({ ...eintrag(), n: pos.current, wer: jetzt() }, '');
    } else {
      pos.current = n;
      st[n] = slug;
    }
    const transition = next.current;
    next.current = 'dissolve';
    // Person und Screen in einem Schritt tauschen, sonst blitzt kurz eine falsche Mischung auf
    flushSync(() => {
      zeigeWieder(slug, wer);
      set({ slug, transition, pos: pos.current });
    });
    wers.current = [...wers.current.slice(0, pos.current), getState().persona, ...(n === undefined ? [] : wers.current.slice(pos.current + 1))];
    sessionStorage.setItem(KEY, JSON.stringify(stack.current.slice(0, pos.current + 1)));
    sessionStorage.setItem(KEY_WER, JSON.stringify(wers.current.slice(0, pos.current + 1)));
    nachOben();
  }, []);

  useEffect(() => {
    history.replaceState({ ...eintrag(), n: pos.current, wer: eintrag().wer ?? jetzt() }, '');
    wers.current[pos.current] ??= getState().persona;
    // Zwei Einträge mit demselben Screen (Lena und Sabine wischen beide) melden sich nur über popstate.
    const onPop = () => { if (eintrag().n !== undefined && read() === stack.current[pos.current]) zeige(); };
    addEventListener('hashchange', zeige);
    addEventListener('popstate', onPop);
    return () => {
      removeEventListener('hashchange', zeige);
      removeEventListener('popstate', onPop);
    };
  }, [zeige]);

  const go = useCallback((to: string, t: Transition = 'smart') => {
    const davor = pos.current > 0 ? stack.current[pos.current - 1] : undefined;
    // Schritte in der App bleiben immer bei derselben Person. Gehört der Eintrag davor jemand anderem, zählt er nicht als „zurück“.
    const wer = wers.current[pos.current - 1], fremd = !!davor && !neutral(davor) && wer !== undefined && wer !== getState().persona;
    const prev = fremd ? undefined : davor;
    next.current = t;
    if (to === 'back' ? prev : prev === to) {
      history.go(-(eintrag().schritt ?? 1));
      // Eingebettet kann „zurück“ gesperrt sein: dann das Ziel direkt öffnen
      clearTimeout(fallback.current);
      fallback.current = window.setTimeout(() => { location.hash = '/' + prev; }, 500);
    }
    else location.hash = '/' + (to === 'back' ? (fremd ? 'p1-personas' : START) : to);
  }, []);

  const als = useCallback((id: PersonaId) => {
    clearTimeout(fallback.current);
    flushSync(() => {
      enterPersona(id);
      history.pushState(null, '', '#/' + personas.find((p) => p.id === id)!.start);
      next.current = 'dissolve';
      dispatchEvent(new HashChangeEvent('hashchange'));
    });
  }, []);

  return <NavContext.Provider value={{ ...state, go, als }}>{children}</NavContext.Provider>;
}

export const useNav = () => useContext(NavContext);
