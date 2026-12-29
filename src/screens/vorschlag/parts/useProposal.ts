import { userPhoto } from '../../../lib/live';
import { dateOf, offerById, whenText } from '../../../lib/offers';
import { currentProposal, personById, userName, useStore } from '../../../lib/store';

/** Der aktuelle Vorschlag mit Person und Angebot, oder null, wenn etwas davon fehlt. */
export function useProposal() {
  const state = useStore();
  const p = currentProposal(state);
  const person = p && personById(p.personId, state);
  const offer = p && offerById(p.offerId, state);
  if (!p || !person || !offer) return null;
  return { p, person, offer, user: p.from?.name ?? userName(state), photo: p.from?.photo ?? userPhoto(), when: whenText(offer, p.date), date: p.date ?? dateOf(offer) };
}

export type Current = NonNullable<ReturnType<typeof useProposal>>;
