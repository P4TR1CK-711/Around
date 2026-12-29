import { useSyncExternalStore } from 'react';
import { offers } from '../data/offers/offers';
import type { Category, KidsArt } from '../data/offers/types';
import { dateIn } from './dates';
import miaPhoto from '../assets/images/mia.jpg';
import ingePhoto from '../assets/images/1314240ea1.jpg';
import rolfPhoto from '../assets/images/1ef0fb39cb.jpg';

/**
 * Die eine Quelle der Wahrheit. Alle Screens lesen Personen, Angebote und Vorschläge von hier.
 * Liegt im localStorage dieses Browsers; Passwörter werden nie gespeichert.
 */
/** empfaenger: Man sieht die App mit den Augen einer Person, die Vorschläge bekommt (nur als Persona Rolf). */
export type Role = 'angehoerige' | 'selbst' | 'anbieter' | 'empfaenger';
export type PersonaId = 'lena' | 'rolf' | 'inge' | 'sabine' | 'peter';
export type Channel = 'WhatsApp' | 'SMS' | 'Anruf';

/** Jemand, für den gesucht wird. `kids`: Kinderseite, `me`: man sucht für sich selbst. */
export type Person = {
  id: string;
  name: string;
  /** Papa, Mama, Oma, Opa, Nachbar:in, Freund:in, Kind, Ich */
  relation: string;
  age?: number;
  ort: string;
  phone: string;
  cc: string;
  channel: Channel;
  photo: string;
  /** entwurf: noch nicht gefragt, eingeladen: Antwort steht aus */
  status: 'entwurf' | 'eingeladen' | 'dabei' | 'abgelehnt';
  demo?: boolean;
  kids?: boolean;
  me?: boolean;
  /** Aus „Schon bei AROUND“ übernommen: Das Profil gibt es schon, gefragt wird trotzdem */
  kontakt?: boolean;
  interests: string[];
  kinds: Category[];
  km: number;
  surprise: string;
  abilities: Record<string, string[]>;
  /** Nur Kinder, freiwillig: Allergien und Ähnliches; der Anbieter sieht es erst nach der Anmeldung */
  note?: string;
};

/** Ein Angebot, das jemandem vorgeschlagen wurde (oder das man selbst angenommen hat). */
export type Proposal = {
  id: string;
  personId: string;
  offerId: string;
  channel: Channel;
  message: string;
  companion: boolean;
  /** Wer den Vorschlag geschickt hat, wenn es nicht die Person ist, die gerade die App benutzt */
  from?: { name: string; photo: string };
  /** Abweichender Termin (yyyy-mm-dd), wenn die Person einen anderen Tag gewählt hat */
  date?: string;
  status: 'gesendet' | 'zugesagt' | 'abgesagt' | 'anruf' | 'vorbei';
  /** Bei „anruf“: Hat die Person um den Anruf gebeten (true) oder will man selbst anrufen? */
  callback?: boolean;
  /** Bei „abgesagt“: War vorher schon zugesagt (Absage statt Ablehnung)? */
  cancelled?: boolean;
  /** Die Person hat einen anderen Tag gewählt, der Anbieter bestätigt ihn noch */
  moved?: boolean;
  /** „Ich komme mit“ wurde zurückgenommen */
  companionOff?: boolean;
  reasons?: string[];
  rating?: string;
  stars?: number;
  again?: boolean;
  /** ISO-Zeitpunkt des Vorschlags */
  at: string;
};

export type ProviderKind = 'privat' | 'verein' | 'firma' | 'kommune';
export type Provider = { kind: ProviderKind; name: string; register: string; contact: string; email: string; phone: string; cc: string; ort: string; plan: string; verified: boolean };

/** Für wen ein Angebot gedacht ist; ohne Angabe für Erwachsene */
export type Audience = 'erwachsene' | 'kinder' | 'gemeinsam';
export type Draft = {
  /** Gesetzt, wenn ein veröffentlichtes Angebot bearbeitet wird */
  id?: string;
  kind: ProviderKind;
  title: string;
  date: string;
  time: string;
  place: string;
  seats: number;
  description: string;
  hours: string;
  wage: string;
  requirements: string[];
  photos: string[];
  /** Gewähltes Bild aus der Auswahl (Kennung), wenn es kein eigenes Foto gibt */
  gallery?: string;
  /** Nur Jobs, freiwillig */
  workTime?: string;
  start?: string;
  /** Nur Aktivitäten: Kinder- oder Jung-&-Alt-Angebote mit Alter von bis */
  audience?: Audience;
  ages?: [number, number];
  /** Was angeboten wird; ohne Angabe Job bei Firmen, sonst Aktivität */
  category?: Exclude<Category, 'kinder'>;
  /** Ende (HH:MM), freiwillig */
  end?: string;
  /** Wie oft es stattfindet; `date` ist dann der erste Termin */
  repeat?: Repeat;
  /** Kosten für Teilnehmende in Euro („4,50“); leer = kostenlos */
  price?: string;
  /** Selbst gewählte Themen, damit das Angebot den passenden Menschen gezeigt wird */
  interests?: string[];
  ride?: boolean;
  /** Nur Jobs: Mindestalter; unter 18 erscheint der Job auch bei Jugendlichen */
  minAge?: number;
};
export type Repeat = 'einmal' | 'woche' | 'zweiwochen' | 'monat';
/** `online`: Der Anbieter ist geprüft, das Angebot erscheint beim Swipen. */
/** `paused`: vom Anbieter vorübergehend ausgeblendet */
export type Published = Draft & { id: string; org: string; online?: boolean; paused?: boolean };

export type State = {
  role: Role;
  /** Gewählte Beispielperson, '' im eigenen Konto */
  persona: PersonaId | '';
  loggedIn: boolean;
  /** Nach „Abmelden“ oder „Alles löschen“: geschützte Screens führen zum Start */
  loggedOut: boolean;
  user: { vorname: string; kontakt: string; photo: string };
  people: Person[];
  /** Für wen gerade gesucht wird */
  activeId: string;
  self: { phone: string; cc: string; vorname: string; geburtsjahr: string; ort: string; trustName: string; trustPhone: string; trustCc: string };
  provider: Provider | null;
  offer: Draft | null;
  published: Published[];
  proposals: Proposal[];
  /** Der Vorschlag, um den es in den Screens 07 bis 18 gerade geht */
  proposalId: string;
  /** Angebot, für das gerade ein Vorschlag geschrieben wird, und für wen */
  offerId: string;
  offerPersonId: string;
  /** Schon gewischte Angebote je Person */
  seen: Record<string, string[]>;
  /** Gemerkte Angebote je Person */
  saved: Record<string, string[]>;
  category: Category;
  /** Gewählter Reiter, wenn für ein Kind gesucht wird */
  kidsArt: KidsArt;
};

const KEY = 'around-prototyp-v8';

const base = { phone: '', cc: '49', status: 'dabei' as const, demo: true, surprise: 'Alles zeigen', abilities: {} };
export const demoPeople: Person[] = [
  { ...base, id: 'mia', name: 'Mia', relation: 'Kind', age: 6, ort: 'Homburg', channel: 'WhatsApp', phone: '0171 5550199', photo: miaPhoto, kids: true, interests: ['Tiere', 'Basteln & Malen', 'Sport'], kinds: ['kinder'], km: 30 },
  { ...base, id: 'inge', abilities: { unterwegs: ['Kurze Strecken'], koerperlich: ['Gemütlich'], kopf: ['Geistig fit'], hinkommen: ['Fahrdienst nötig'] }, name: 'Inge Müller', relation: 'Oma', age: 86, ort: 'Bischmisheim', channel: 'Anruf', phone: '069 90009012', photo: ingePhoto, interests: ['Singen & Musik', 'Kaffee & Kuchen', 'Karten & Spiele'], kinds: ['aktivitaet', 'job', 'ehrenamt', 'verein'], km: 20 },
  { ...base, id: 'rolf', abilities: { unterwegs: ['Gut zu Fuß'], koerperlich: ['Mittel'], kopf: ['Geistig fit'], hinkommen: ['Bus & Bahn'] }, name: 'Rolf Becker', relation: 'Papa', age: 66, ort: 'Homburg', channel: 'WhatsApp', phone: '0171 3920012', photo: rolfPhoto, interests: ['Fußball', 'Wandern', 'Werkeln'], kinds: ['aktivitaet', 'job', 'ehrenamt', 'verein'], km: 30 },
];

const ago = (days: number) => new Date(Date.now() - days * 864e5).toISOString();
const demoDate = (id: string) => dateIn(offers.find((o) => o.id === id)!.inDays!);
const demoProposals = (): Proposal[] => [
  { id: 'd1', personId: 'inge', offerId: 'a03', date: demoDate('a03'), channel: 'Anruf', message: '', companion: true, status: 'zugesagt', at: ago(3) },
  { id: 'd2', personId: 'rolf', offerId: 'a04', date: demoDate('a04'), channel: 'WhatsApp', message: '', companion: true, status: 'gesendet', at: ago(1) },
  { id: 'd3', personId: 'inge', offerId: 'a18', date: demoDate('a18'), channel: 'Anruf', message: '', companion: true, status: 'anruf', callback: false, at: ago(1) },
  { id: 'd5', personId: 'mia', offerId: 'k02', date: demoDate('k02'), channel: 'WhatsApp', message: '', companion: false, status: 'zugesagt', at: ago(2) },
];

export const newPerson = (): Person => ({
  id: 'p' + Date.now().toString(36), name: '', relation: 'Mama', ort: '', phone: '', cc: '49', channel: 'WhatsApp', photo: '', status: 'entwurf',
  interests: [], kinds: ['aktivitaet', 'job', 'ehrenamt', 'verein'], km: 25, surprise: 'Alles zeigen', abilities: {},
});

/** Platzhalter, solange noch niemand angelegt ist (`people` ist leer). */
export const nobody: Person = { ...newPerson(), id: '', relation: '' };

export const initial = (): State => ({
  role: 'angehoerige',
  persona: '',
  loggedIn: false,
  loggedOut: false,
  user: { vorname: '', kontakt: '', photo: '' },
  people: demoPeople,
  activeId: 'mia',
  self: { phone: '', cc: '49', vorname: '', geburtsjahr: '', ort: '', trustName: '', trustPhone: '', trustCc: '49' },
  provider: null,
  offer: null,
  published: [],
  proposals: demoProposals(),
  proposalId: 'd2',
  offerId: 'a01',
  offerPersonId: 'rolf',
  seen: {},
  saved: {},
  category: 'aktivitaet',
  kidsArt: 'einmal',
});

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...initial(), ...(JSON.parse(raw) as Partial<State>) } : initial();
  } catch {
    return initial();
  }
}

let state = load();
const listeners = new Set<() => void>();

export const getState = () => state;

/** Teilzustand ändern, als Objekt oder als Funktion des alten Zustands. */
export function update(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Speicher voll (große Fotos): dann nur im Arbeitsspeicher behalten.
  }
  listeners.forEach((l) => l());
}

/** Alle Eingaben löschen und die Beispieldaten wiederherstellen. */
export const reset = () => update(initial());

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Aktueller Zustand; die Komponente rendert neu, sobald er sich ändert. */
export const useStore = () => useSyncExternalStore(subscribe, getState);

// ---------- Personen ----------

const family = ['Papa', 'Mama', 'Oma', 'Opa'];

/** Die Person, für die gerade gesucht wird. */
export const activePerson = (s: State = state): Person => s.people.find((p) => p.id === s.activeId) ?? s.people[0] ?? nobody;
export const personById = (id: string, s: State = state): Person | undefined => s.people.find((p) => p.id === id);

/** Vorname. Viele tippen „Oma Inge“ als Namen: Dann zählt „Inge“. */
export const firstName = (n: string) => {
  const parts = n.trim().split(/\s+/);
  return (parts.length > 1 && family.some((f) => f.toLowerCase() === parts[0].toLowerCase()) ? parts[1] : parts[0]) ?? '';
};
/** „Mama Maria“, „Rolf“ bei Nachbarn, „Dich“ gibt es nicht: für `me` der Vorname. */
export const displayName = (p: Person) => (family.includes(p.relation) ? (firstName(p.name).toLowerCase() === p.relation.toLowerCase() ? p.relation : `${p.relation} ${firstName(p.name)}`.trim()) : firstName(p.name) || 'Neue Person');
/** Anrede in Nachrichten: „Mama“ oder der Vorname. */
export const addressOf = (p: Person) => (family.includes(p.relation) ? p.relation : firstName(p.name));
export const genitive = (n: string) => (/[sßxz]$/.test(n) ? n + '’' : n + 's');
/** Name der Person, die gerade die App benutzt. */
export const userName = (s: State = state) => firstName(s.user.vorname) || 'Lena';

export const updatePerson = (id: string, patch: Partial<Person>) => update((s) => ({ people: s.people.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

/** Neue Person anlegen (vorne in der Liste) und aktiv machen. */
export function addPerson(p: Person) {
  update((s) => ({ people: [p, ...s.people.filter((x) => x.id !== p.id)], activeId: p.id }));
}
export const removePerson = (id: string) =>
  update((s) => {
    const people = s.people.filter((p) => p.id !== id);
    return { people, proposals: s.proposals.filter((p) => p.personId !== id), activeId: s.activeId === id ? people[0]?.id ?? '' : s.activeId };
  });

// ---------- Vorschläge ----------

/** Der Vorschlag, um den es gerade geht. */
export const currentProposal = (s: State = state): Proposal | undefined => s.proposals.find((p) => p.id === s.proposalId);

/**
 * Vorschlag anlegen. `date` ist der Termin des Angebots an diesem Tag und bleibt danach fest.
 * Ein offener oder abgelehnter Vorschlag für dasselbe Angebot wird ersetzt, eine Zusage nie überschrieben.
 */
export function addProposal(p: Omit<Proposal, 'id' | 'at'>): string {
  const old = state.proposals.find((x) => x.personId === p.personId && x.offerId === p.offerId);
  if (old && (old.status === 'zugesagt' || old.status === 'vorbei')) {
    update({ proposalId: old.id });
    return old.id;
  }
  const id = 'v' + Date.now().toString(36);
  update((s) => ({
    proposals: [{ ...p, id, at: new Date().toISOString() }, ...s.proposals.filter((x) => x !== old)],
    proposalId: id,
    seen: { ...s.seen, [p.personId]: [...new Set([...(s.seen[p.personId] ?? []), p.offerId])] },
  }));
  return id;
}
export const updateProposal = (id: string, patch: Partial<Proposal>) => update((s) => ({ proposals: s.proposals.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

/** Beispielpersonen samt ihren Vorschlägen ein- oder ausblenden. Ein eigenes Konto startet ohne sie. */
export const demoVisible = (s: State = state) => s.people.some((p) => p.demo);
export function setDemo(on: boolean) {
  update((s) => {
    const own = s.people.filter((p) => !p.demo), ids = new Set(demoPeople.map((p) => p.id));
    // Wer schon als Kontakt übernommen ist, erscheint nicht doppelt.
    const demo = demoPeople.filter((d) => !own.some((p) => p.name === d.name));
    const people = on ? [...own, ...demo] : own;
    const proposals = s.proposals.filter((p) => !ids.has(p.personId));
    return {
      people, proposals: on ? [...proposals, ...demoProposals().filter((p) => demo.some((d) => d.id === p.personId))] : proposals,
      activeId: people.some((p) => p.id === s.activeId) ? s.activeId : people[0]?.id ?? '',
    };
  });
}

/** Angebot für diese Person als gewischt merken. */
export const markSeen = (personId: string, offerId: string) =>
  update((s) => ({ seen: { ...s.seen, [personId]: [...new Set([...(s.seen[personId] ?? []), offerId])] } }));
export const unmarkSeen = (personId: string, offerId: string) =>
  update((s) => ({ seen: { ...s.seen, [personId]: (s.seen[personId] ?? []).filter((x) => x !== offerId) } }));
export const clearSeen = (personId: string, offerIds: string[]) =>
  update((s) => ({ seen: { ...s.seen, [personId]: (s.seen[personId] ?? []).filter((x) => !offerIds.includes(x)) } }));

/** Angebot für diese Person merken oder wieder vergessen. */
export const toggleSaved = (personId: string, offerId: string) =>
  update((s) => {
    const list = s.saved[personId] ?? [];
    return { saved: { ...s.saved, [personId]: list.includes(offerId) ? list.filter((x) => x !== offerId) : [offerId, ...list] } };
  });
