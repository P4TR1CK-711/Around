import { dateOf, offerById, type Offer } from '../../../lib/offers';
import { displayName, type Person, type Proposal, type State } from '../../../lib/store';

/** Ein Vorschlag zusammen mit Person, Angebot und dem gültigen Termin. */
export type Eintrag = { p: Proposal; person: Person; offer: Offer; date?: string };

/** Alle Vorschläge, zu denen es Person und Angebot noch gibt, nach Termin sortiert (regelmäßige zuletzt). */
export function eintraege(s: State): Eintrag[] {
  return s.proposals
    .flatMap((p) => {
      const person = s.people.find((x) => x.id === p.personId);
      const offer = offerById(p.offerId, s);
      return person && offer ? [{ p, person, offer, date: p.date ?? dateOf(offer) }] : [];
    })
    .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
}
const tage = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
/** Nach Datum; regelmäßige danach, von Montag bis Sonntag. */
const sortKey = ({ date, offer }: Eintrag) => {
  if (date) return `${date} ${offer.time ?? ''}`;
  const w = weekly(offer);
  return w ? `9999 ${(w.tag + 6) % 7} ${w.von}` : '9999 9';
};
/** Wochentag und Uhrzeit aus „Jeden Mittwoch, 17:00 bis 18:30 Uhr“ */
const weekly = (o: Offer) => {
  const m = /^Jeden (\S+?),? (\d\d:\d\d)(?: bis (\d\d:\d\d))?/.exec(o.regular ?? '');
  const tag = m ? tage.indexOf(m[1].replace(',', '')) : -1;
  return m && tag >= 0 ? { tag, von: m[2], bis: m[3] } : undefined;
};
/** Zweite Zusage derselben Person zur selben Zeit, damit nichts doppelt belegt ist. */
export function ueberschneidung(e: Eintrag, alle: Eintrag[]): Eintrag | undefined {
  const slot = (x: Eintrag) => (x.date && x.offer.time ? { tag: new Date(x.date + 'T00:00').getDay(), von: x.offer.time, bis: x.offer.end } : weekly(x.offer));
  const plus = (t: string) => `${String(Math.min(23, +t.slice(0, 2) + 1)).padStart(2, '0')}${t.slice(2)}`;
  const a = slot(e);
  if (!a || e.p.status !== 'zugesagt') return undefined;
  return alle.find((x) => {
    const b = slot(x);
    return x.p.id !== e.p.id && x.person.id === e.person.id && x.p.status === 'zugesagt' && !!b && a.tag === b.tag
      && (!e.date || !x.date || e.date === x.date) && a.von < (b.bis ?? plus(b.von)) && b.von < (a.bis ?? plus(a.von));
  });
}

export type Gruppe = 'offen' | 'zugesagt' | 'vorbei';
export const gruppe = (p: Proposal): Gruppe => (p.status === 'zugesagt' ? 'zugesagt' : p.status === 'gesendet' || p.status === 'anruf' ? 'offen' : 'vorbei');

/** Name in Listen; man selbst heißt „Du“ bzw. „Ich“. */
export const label = (p: Person, me = 'Du selbst') => (p.me ? me : displayName(p));
/** Wie `label`, aber bei zwei gleichen Namen unterscheidbar (Beispiel, Alter oder Ort). */
export function eindeutig(s: State, p: Person, me = 'Du selbst') {
  const n = label(p, me);
  if (p.me || !s.people.some((x) => x.id !== p.id && !x.me && displayName(x) === n)) return n;
  if (p.demo) return `${n} (Beispiel)`;
  const zusatz = p.age || p.ort;
  return zusatz ? `${n}, ${zusatz}` : n;
}

/** Person wechseln; die Swipe-Kategorie muss zur neuen Person passen. */
export const waehle = (s: State, p: Person): Partial<State> => ({
  activeId: p.id,
  category: p.kids ? 'kinder' : p.kinds.includes(s.category) ? s.category : p.kinds[0] ?? 'aktivitaet',
});

const farben = ['#a35500', '#6a4fb3', '#1f7a55', '#b3261e', '#1565a8', '#8a2c6d', '#6b5d00', '#00696e'];
/** Feste Farbe je Person. Von hinten gezählt, weil neue Personen vorne dazukommen. */
export const farbe = (s: State, id: string) => farben[Math.max(0, s.people.length - 1 - s.people.findIndex((p) => p.id === id)) % farben.length];
