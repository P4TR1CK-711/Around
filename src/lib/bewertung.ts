import type { Offer } from './offers';
import { getState, type State } from './store';

export type Bewertung = { schnitt: number; anzahl: number };

/** Beispielwerte je Angebot: immer gleich, zwischen 4,3 und 4,9 Sternen. */
const beispiel = (id: string): Bewertung => {
  if (id === 'a01') return { schnitt: 4.8, anzahl: 12 };
  const n = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
  return { schnitt: 4.3 + (n % 7) / 10, anzahl: 5 + (n % 29) };
};

/** Sterne eines Angebots: Beispielwerte plus alles, was hier in der App vergeben wurde. Selbst erstellte Angebote starten ohne. */
export function bewertungFor(o: Offer, s: State = getState()): Bewertung | undefined {
  const neu = s.proposals.filter((p) => p.offerId === o.id && p.stars).map((p) => p.stars!);
  const b = o.own ? { schnitt: 0, anzahl: 0 } : beispiel(o.id);
  const anzahl = b.anzahl + neu.length;
  return anzahl ? { schnitt: (b.schnitt * b.anzahl + neu.reduce((x, y) => x + y, 0)) / anzahl, anzahl } : undefined;
}

/** „4,8“ */
export const schnittText = (b: Bewertung) => b.schnitt.toFixed(1).replace('.', ',');
/** „12 Bewertungen“ */
export const anzahlText = (b: Bewertung) => (b.anzahl === 1 ? '1 Bewertung' : `${b.anzahl} Bewertungen`);
