/** Gedächtnis der Anmelde-Abläufe über mehrere Screens hinweg (nichts davon ist ein zweiter Datenbestand). */
import type { Category } from '../../data/offers/types';
import { clearDrafts } from '../../components/form/useForm';
import { clearOwn } from '../../lib/personas';
import { activePerson, getState, personById, reset, update, type State } from '../../lib/store';

const read = <T,>(store: Storage, key: string, fallback: T): T => {
  try {
    return { ...fallback, ...(JSON.parse(store.getItem(key) ?? '{}') as Partial<T>) };
  } catch {
    return fallback;
  }
};
const write = (store: Storage, key: string, value: unknown) => {
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Speicher voll (große Fotos): dann nur im Arbeitsspeicher behalten.
  }
};

// ---------- Person anlegen oder einladen (a5 bis a8) ----------

export type Mode = 'kind' | 'profil' | 'einladen';
/** `id`: die Person, die gerade angelegt oder geändert wird ('' = noch nicht gespeichert). `n` trennt die Formular-Entwürfe. */
type Flow = { n: number; id: string; mode: Mode | 'bearbeiten'; photo: string };

const FLOW = 'around-person-anlegen';
let flow = read<Flow>(sessionStorage, FLOW, { n: 0, id: '', mode: 'profil', photo: '' });

export const getFlow = () => flow;
export function setFlow(patch: Partial<Flow>) {
  flow = { ...flow, ...patch };
  write(sessionStorage, FLOW, flow);
}
/** Die nächste Person wird wieder neu angelegt und überschreibt niemanden. */
export const resetFlow = () => setFlow({ n: flow.n + 1, id: '', photo: '', mode: flow.mode === 'bearbeiten' ? 'profil' : flow.mode });
/** Eine vorhandene Person ändern: danach `go('a6-profil-anlegen')`. */
export const editPerson = (id: string) => setFlow({ n: flow.n + 1, id, photo: '', mode: 'bearbeiten' });
/** Die Person dieses Ablaufs, sonst die aktive. */
export const flowPerson = (s: State) => personById(flow.id, s) ?? activePerson(s);

// Wer den Ablauf verlässt, ist damit fertig.
const steps = ['a5-wen-unterstuetzt-du', 'a6-profil-anlegen', 'a7-einverstaendnis-einholen', 'a7b-einladung-gesendet', 'a8-rolf-stimmt-zu'];
addEventListener('hashchange', () => {
  if ((flow.id || flow.photo) && !steps.includes(location.hash.replace(/^#\/?/, ''))) resetFlow();
});

// Der Haken beim Einverständnis bleibt, auch wenn man über „Zurück“ wiederkommt.
const CONSENT = 'around-einverstaendnis';
export const hasConsent = (id: string) => !!read<Record<string, boolean>>(sessionStorage, CONSENT, {})[id];
export const setConsent = (id: string, on: boolean) => write(sessionStorage, CONSENT, { ...read<Record<string, boolean>>(sessionStorage, CONSENT, {}), [id]: on });

/** Hinweis bei Wohnorten außerhalb des Pilotgebiets (blockiert nichts). */
export const PILOT_HINT = 'AROUND startet im Raum Homburg und Saarbrücken. Entfernungen rechnen wir vorerst ab Homburg.';

// ---------- Auswahl auf der Startseite ----------

/** Für wen zuerst gesucht wird; ist nach der Anmeldung in der Rollenwahl schon angekreuzt. */
export type Ziel = 'kind' | 'angehoerige' | 'selbst' | 'anbieter' | '';
let ziel: Ziel = (sessionStorage.getItem('around-ziel') ?? '') as Ziel;
export const getZiel = () => ziel;
export const setZiel = (z: Ziel) => {
  ziel = z;
  sessionStorage.setItem('around-ziel', z);
};

// ---------- Verschickte Einladungen ----------

type Sent = { at: string; mode: Mode };
const SENT = 'around-einladungen';
export const sentInfo = (id: string): Sent | undefined => read<Record<string, Sent>>(localStorage, SENT, {})[id];
export const markSent = (id: string, mode: Mode) =>
  write(localStorage, SENT, { ...read<Record<string, Sent>>(localStorage, SENT, {}), [id]: { at: new Date().toISOString(), mode } });

// ---------- Konto (a2 bis a4) ----------

/** Alles vom vorigen Konto entfernen; nur ein gerade gewähltes Foto bleibt. */
export function startFresh() {
  const { photo } = getState().user;
  reset();
  clearOwn();
  ['around-einladungen', 'around-anrufe'].forEach((k) => localStorage.removeItem(k));
  ['around-selbst', 'around-anbieter-art'].forEach((k) => sessionStorage.removeItem(k));
  clearDrafts();
  resetFlow();
  // Fotos der Beispielpersonen gehören nicht ins eigene Konto, nur selbst gewählte
  update((s) => ({ user: { ...s.user, photo: photo.startsWith('data:') ? photo : '' } }));
}

/** Nur im Arbeitsspeicher: Passwörter werden nie gespeichert. `prefill` kommt von „Anmelden“. */
export const konto = { passwort: '', consent: false, prefill: '' };

// ---------- Für mich selbst (B3 bis B5) ----------

export type Senior = { km: number; abilities: Record<string, string[]>; interests: string[]; kinds: Category[] };
const SENIOR = 'around-selbst';

/** Angefangene Angaben, sonst die der gespeicherten eigenen Person. */
export function getSenior(s: State): Senior {
  const me = personById('ich', s);
  return read<Senior>(sessionStorage, SENIOR, {
    km: me?.km ?? 5,
    abilities: me?.abilities ?? {},
    interests: me?.interests ?? [],
    kinds: me?.kinds ?? ['aktivitaet'],
  });
}
export const setSenior = (s: State, patch: Partial<Senior>) => write(sessionStorage, SENIOR, { ...getSenior(s), ...patch });
export const clearSenior = () => sessionStorage.removeItem(SENIOR);
