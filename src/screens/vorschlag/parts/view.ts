// Gemeinsame Texte und Regeln für die Vorschlags-Screens
import type { InfoRowData } from '../../../data/vorschlag/types';
import { costText, longDate, timeText, type Offer } from '../../../lib/offers';
import { addressOf, firstName, getState, update, type Person } from '../../../lib/store';
import type { Current } from './useProposal';

/** Gründe für ein Nein (10c, r1 und 16) */
export const reasonOptions = ['Keine Zeit', 'Nicht mein Ding', 'Zu weit weg', 'Lieber mit Begleitung'].map((label) => ({ label }));

/** Titel und Foto verborgen? */
export const isHidden = (person: Person) => person.surprise !== 'Alles zeigen';
/** Ort aus dem Treffpunkt: Teil nach dem letzten Komma, sonst das letzte Wort („St. Ingbert“ bleibt zusammen). */
export const town = (place: string) => (place.includes(',') ? place.split(',').pop()! : /(St\. )?\S+$/.exec(place.trim())?.[0] ?? place).trim();
/** Was die Person vom Treffpunkt sieht. */
export const placeFor = (person: Person, offer: Offer) => (person.surprise === 'Überraschung' ? `In ${town(offer.place)}` : offer.place);

const greetings: Partial<Record<Offer['category'], string>> = {
  job: 'da wird jemand gesucht, das passt zu dir!',
  ehrenamt: 'da könnten sie dich gut gebrauchen!',
  verein: 'vielleicht ist der Verein was für dich!',
};
/** Geht ein Kind schon hin, wird das zum Grund der Einladung. */
const kidGoing = (offer: Offer) => {
  const s = getState();
  return s.people.find((k) => k.kids && s.proposals.some((x) => x.personId === k.id && x.offerId === offer.id && x.status === 'zugesagt'));
};
export const defaultMessage = (person: Person, offer: Offer, companion: boolean) =>
  kidGoing(offer) ? `${addressOf(person)}, ${firstName(kidGoing(offer)!.name)} geht hin und freut sich, wenn du mitkommst!${companion ? ' Ich bin auch dabei.' : ''}` :
  `${addressOf(person)}, ${greetings[offer.category] ?? 'das wär doch was für dich!'}${companion ? ' Beim ersten Mal komme ich mit.' : ''}`;

/** Termin, Uhrzeit, Ort und Begleitung, so wie die Person sie sieht. */
export function factsFor({ p, person, offer, user, date }: Current): InfoRowData[] {
  const rows: InfoRowData[] = [{ tone: 'tile', icon: 'cal-b35f00-24', title: date ? longDate(date) : offer.regular ?? 'Termin nach Absprache' }];
  if (date && offer.time) rows.push({ tone: 'tile', icon: 'clock-b35f00-24', title: timeText(offer) });
  // Gewünschte Woche bei Angeboten ohne festen Termin (steht in `reasons`)
  if (!date && p.status === 'zugesagt' && p.reasons?.length) rows.push({ tone: 'tile', icon: 'clock-b35f00-24', title: `Start: ${p.reasons[0]}` });
  rows.push({ tone: 'tile', icon: 'pin-b35f00-24', title: p.status === 'zugesagt' && offer.address ? offer.address : placeFor(person, offer) });
  rows.push({ tone: 'tile', icon: 'euro-b35f00-20', title: costText(offer) });
  if (offer.ride) rows.push({ tone: 'tile', icon: 'car-b35f00-18', title: 'Fahrdienst möglich' });
  if (p.companion) rows.push({ tone: 'tile', icon: 'users-b35f00-24', title: `${user} kommt mit` });
  return rows;
}

/** Weiter swipen, und zwar für die Person des Vorschlags. */
export const swipeFor = (person: Person, go: (to: string) => void) => {
  update({ activeId: person.id });
  go('05-swipen');
};
