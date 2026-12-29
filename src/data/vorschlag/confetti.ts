import type { Confetto } from './types';

const lila = 'var(--lila)';
const orange = 'var(--orange)';
const apricot = '#ffb666';

/** Konfetti auf den Bestätigungs-Screens (Positionen für die Variante 08). */
export const confetti: Confetto[] = [
  { x: 365, y: 159, w: 14, h: 14, rot: -63, color: lila },
  { x: 25, y: 169, w: 10, h: 5, rot: -26, color: orange },
  { x: 245, y: 89, w: 10, h: 10, rot: -79, color: orange },
  { x: 155, y: 94, w: 14, h: 7, rot: -42, color: lila },
  { x: 305, y: 269, w: 10, h: 10, rot: -5, color: apricot },
  { x: 95, y: 259, w: 10, h: 5, rot: -58, color: apricot },
  { x: 345, y: 199, w: 14, h: 14, rot: -21, color: lila },
  { x: 45, y: 209, w: 10, h: 5, rot: -74, color: orange },
  { x: 315, y: 119, w: 10, h: 10, rot: -37, color: orange },
  { x: 65, y: 129, w: 14, h: 7, color: lila },
];
