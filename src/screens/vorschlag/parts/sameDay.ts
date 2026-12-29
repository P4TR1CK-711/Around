// Hinweis, wenn die Person an dem Tag schon etwas zugesagt hat
import { dateOf, offerById } from '../../../lib/offers';
import type { Person, State } from '../../../lib/store';
import { isHidden } from './view';

export function sameDayText(s: State, person: Person, date: string | undefined, offerId: string): string {
  if (!date) return '';
  for (const p of s.proposals) {
    if (p.personId !== person.id || p.offerId === offerId || p.status !== 'zugesagt') continue;
    const o = offerById(p.offerId, s);
    if (!o || (p.date ?? dateOf(o)) !== date) continue;
    // Eine Überraschung wird auch hier nicht verraten
    const title = isHidden(person) && !person.me ? 'eine Überraschung' : o.title;
    return `Am selben Tag hast du schon: ${title}${o.time ? ` um ${o.time} Uhr` : ''}.`;
  }
  return '';
}
