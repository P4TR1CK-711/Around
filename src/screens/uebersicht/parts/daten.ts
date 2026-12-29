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
    .sort((a, b) => `${a.date ?? '9999'} ${a.offer.time ?? ''}`.localeCompare(`${b.date ?? '9999'} ${b.offer.time ?? ''}`));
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
