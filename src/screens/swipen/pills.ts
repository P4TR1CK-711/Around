import { agesText, categories, kidsArten, type Offer } from '../../lib/offers';

/** Art des Angebots, Preis, freie Plätze und ggf. Fahrdienst. */
export const pillsOf = (o: Offer) => [
  o.art ? kidsArten.find((a) => a.id === o.art)!.single :
  o.category === 'aktivitaet' && o.inDays !== undefined ? 'Einmal ausprobieren' : categories.find((c) => c.id === o.category)!.single,
  ...(o.ages ? [agesText(o)!] : []),
  ...(o.category === 'ehrenamt' ? [] : [o.price]),
  ...(o.seats ? [o.category === 'ehrenamt' ? `${o.seats} gesucht` : o.seats === 1 ? '1 Platz' : `${o.seats} Plätze`] : []),
  ...(o.ride ? ['Fahrdienst'] : []),
];
