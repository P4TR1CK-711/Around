import { addProposal, firstName, update, type Person } from '../../lib/store';
import { dateOf, type Offer } from '../../lib/offers';
import { toast } from '../../components/Toast';
import type { Transition } from '../../nav';

/** Man selbst und Kinder werden direkt angemeldet, alle anderen bekommen einen Vorschlag. */
export const direct = (p: Person) => Boolean(p.me || p.kids);

export const kidsNote = 'Bitte plane ein, dass jemand Erwachsenes mitkommt.';

/** „Ja“ zu einem Angebot, vom Stapel oder von der Detailseite aus. Bei direkter Anmeldung kommt die Kennung zurück. */
export function accept(p: Person, o: Offer, go: (to: string, t?: Transition) => void, quiet = false) {
  if (!direct(p)) {
    update({ offerId: o.id, offerPersonId: p.id });
    go('07-vorschlag-senden');
    return undefined;
  }
  const id = addProposal({ personId: p.id, offerId: o.id, channel: p.channel, message: '', companion: false, date: dateOf(o), status: 'zugesagt' });
  if (!quiet) toast(p.me ? `${o.category === 'job' ? 'Interesse gemeldet' : 'Du bist dabei'}: ${o.title}` : `${firstName(p.name)} ist angemeldet. ${kidsNote}`);
  return id;
}
