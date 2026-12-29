import { update } from '../../../lib/store';
import { useNav } from '../../../nav';
import { waehle, type Eintrag } from './daten';

/** Zu einem Vorschlag springen: erst Person und Vorschlag setzen, damit der Zielscreen dasselbe zeigt. */
export function useOeffnen() {
  const { go } = useNav();
  const zu = (e: Eintrag, slug: string) => {
    update((s) => ({ ...waehle(s, e.person), proposalId: e.p.id, offerId: e.offer.id }));
    go(slug);
  };
  /** Detailseite des Angebots; eigene Angebote haben eine gemeinsame Seite. */
  const detail = (e: Eintrag) => zu(e, e.offer.own ? 'angebot-neu' : `angebot-${e.offer.id}`);
  return { zu, detail };
}
