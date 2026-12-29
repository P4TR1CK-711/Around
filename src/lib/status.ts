import { offerById } from './offers';
import { displayName, firstName, type Person, type Proposal } from './store';

/** Job für mich selbst oder mein Kind: Das Ja ist nur ein Interesse, kein fester Einsatz. */
export const isInterest = (p: Proposal, person: Person) => {
  if (p.from || !(person.me || person.kids)) return false;
  const o = offerById(p.offerId, undefined, person);
  return o?.category === 'job' || o?.art === 'job';
};
/** Wunschtermin, den der Anbieter noch nicht bestätigt hat */
export const isWish = (p: Proposal) => p.status === 'zugesagt' && !!p.moved;

/** Einheitlicher Wortlaut für den Stand eines Vorschlags. Alle Screens benutzen diese Texte. */
export function statusText(p: Proposal, person: Person): string {
  const name = displayName(person);
  switch (p.status) {
    case 'gesendet': return person.me && p.from ? 'Wartet auf deine Antwort' : `Antwort von ${name} steht aus`;
    case 'anruf': return person.me ? (p.callback ? 'Du hast um einen Anruf gebeten' : 'Anruf steht aus') : p.callback ? `${name} möchte angerufen werden` : `Du wolltest ${name} anrufen`;
    case 'zugesagt':
      if (p.moved) return person.me ? 'Wunschtermin angefragt' : `${name} möchte kommen, der Wunschtermin ist angefragt`;
      if (isInterest(p, person)) return 'Interesse gemeldet';
      return person.me ? 'Du bist dabei' : person.kids ? `${firstName(person.name)} ist angemeldet` : `${name} ist dabei`;
    case 'abgesagt': return p.cancelled ? 'Abgesagt' : person.me ? 'Du hast abgelehnt' : `${name} möchte lieber nicht`;
    case 'vorbei': return p.rating ? `Vorbei · ${p.rating}` : 'Vorbei';
  }
}
/** Kurzform für enge Stellen. */
export const statusShort = (p: Proposal) => ({ gesendet: 'Antwort steht aus', anruf: 'Anruf steht aus', zugesagt: p.moved ? 'Wunschtermin angefragt' : 'Zugesagt', abgesagt: p.cancelled ? 'Abgesagt' : 'Abgelehnt', vorbei: 'Vorbei' })[p.status];

/** Liegt der Termin hinter uns? Angebote ohne festen Termin: nie automatisch. */
export const isPast = (date?: string) => !!date && new Date(date + 'T23:59') < new Date();
