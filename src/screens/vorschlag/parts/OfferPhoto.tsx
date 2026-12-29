import type { Offer } from '../../../lib/offers';
import { cx } from './cx';
import s from './person.module.css';

/** Angebotsfoto; bei Überraschungen unscharf mit Hinweis statt Titel. */
export function OfferPhoto({ offer, hidden, className }: { offer: Offer; hidden?: boolean; className: string }) {
  return (
    <div className={cx(s.photo, className)}>
      <div className={cx(s.image, hidden && s.blur)} style={{ backgroundImage: `url("${offer.photo}")` }} />
      {hidden && <p className={s.hint}>Überraschung, Hinweis: {offer.hint}</p>}
    </div>
  );
}
