import { useEffect, useState } from 'react';
import { getState, useStore } from '../lib/store';
import s from './Toast.module.css';

let push: (msg: string) => void = () => {};

/** Kurze Meldung unten am Bildschirm, z. B. für Funktionen, die der Prototyp nur andeutet. */
export const toast = (msg: string) => push(msg);

/** Wer gerade die App benutzt; eine Meldung gilt nur dort, wo sie entstanden ist. */
const viewer = (s = getState()) => `${s.persona}/${s.loggedOut}`;

export function Toaster() {
  const now = viewer(useStore());
  const [msg, setMsg] = useState<{ text: string; n: number; by: string } | null>(null);
  useEffect(() => {
    push = (text) => setMsg((m) => ({ text, n: (m?.n ?? 0) + 1, by: viewer() }));
    return () => { push = () => {}; };
  }, []);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3200);
    return () => clearTimeout(t);
  }, [msg]);
  // Nach Personawechsel oder Abmelden verschwindet die Meldung für immer
  useEffect(() => setMsg((m) => (m && m.by !== now ? null : m)), [now]);
  return (
    <div className={s.region} role="status" aria-live="polite">
      {msg && <p key={msg.n} className={s.toast}>{msg.text}</p>}
    </div>
  );
}
