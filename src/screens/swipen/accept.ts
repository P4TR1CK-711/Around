import { addProposal, firstName, update, type Person, type State } from '../../lib/store';
import { dateOf, type Offer } from '../../lib/offers';
import { toast } from '../../components/Toast';
import type { Transition } from '../../nav';

/** Man selbst und Kinder werden direkt angemeldet, alle anderen bekommen einen Vorschlag. */
export const direct = (p: Person) => Boolean(p.me || p.kids);

/** Ab 14 kommen Jugendliche allein zurecht. */
export const kidsNote = (p: Person) => ((p.age ?? 0) < 14 ? 'Bitte plane ein, dass jemand Erwachsenes mitkommt.' : 'Du kannst jederzeit absagen.');

/** Job, auch für Jugendliche: Ein „Ja“ ist erst einmal Interesse. */
export const isJob = (o: Offer | undefined) => o?.category === 'job' || o?.art === 'job';
export const jobStand = (p: Person) => (p.me ? 'Interesse gemeldet' : `Interesse für ${firstName(p.name)} gemeldet`);
/** Unter 16 Jahren braucht ein Job das Ja der Eltern. */
export const needsParents = (p: Person) => Boolean(p.kids && (p.age ?? 16) < 16);

/** Wer bei einem Angebot für Jung und Alt mitkommen könnte: zuerst Oma oder Opa, sonst jemand anderes Erwachsenes. */
export const grownUpFor = (o: Offer | undefined, s: State) => {
  if (o?.art !== 'zusammen') return undefined;
  const free = s.people.filter((p) => !p.kids && !p.me && p.status === 'dabei' && !s.proposals.some((x) => x.personId === p.id && x.offerId === o.id));
  return free.find((p) => p.relation === 'Oma' || p.relation === 'Opa') ?? free[0];
};
/** Vorschlag für dasselbe Angebot an die Person beginnen. */
export function inviteAlong(p: Person, o: Offer, go: (to: string) => void) {
  update({ offerId: o.id, offerPersonId: p.id });
  go('07-vorschlag-senden');
}

/** „Ja“ zu einem Angebot, vom Stapel oder von der Detailseite aus. Bei direkter Anmeldung kommt die Kennung zurück. */
export function accept(p: Person, o: Offer, go: (to: string, t?: Transition) => void, quiet = false) {
  if (!direct(p)) {
    update({ offerId: o.id, offerPersonId: p.id });
    go('07-vorschlag-senden');
    return undefined;
  }
  const id = addProposal({ personId: p.id, offerId: o.id, channel: p.channel, message: '', companion: false, date: dateOf(o), status: 'zugesagt' });
  if (!quiet) toast(isJob(o) ? `${jobStand(p)}: ${o.title}` : p.me ? `Du bist dabei: ${o.title}` : `${firstName(p.name)} ist angemeldet. ${kidsNote(p)}`);
  return id;
}
