import { categories, type Offer } from '../../lib/offers';

/** Art des Angebots, Preis, freie Plätze und ggf. Fahrdienst. */
export const pillsOf = (o: Offer) => [
  o.category === 'aktivitaet' && o.inDays !== undefined ? 'Einmal ausprobieren' : categories.find((c) => c.id === o.category)!.single,
  ...(o.category === 'ehrenamt' ? [] : [o.price]),
  ...(o.seats ? [o.seats === 1 ? '1 Platz' : `${o.seats} Plätze`] : []),
  ...(o.ride ? ['Fahrdienst'] : []),
];
