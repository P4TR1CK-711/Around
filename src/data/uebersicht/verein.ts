import { photos } from './shared';

/** Beispielansicht, solange kein Anbieter angemeldet ist. */
export const vereinKopf = {
  photo: photos.peter,
  greeting: 'Hallo Peter',
  club: 'SV Homburg 1910 e.V.',
  badge: 'BEISPIEL',
};

export const vereinKennzahlen = [
  { value: '3', label: 'neue Zusagen' },
  { value: '14', label: 'Probe-Teilnahmen im Monat' },
];

export const vereinNeuigkeit = {
  badge: 'NEU',
  text: 'Klaus B. (66) kommt am Do zum Probetraining – mit Begleitung.',
};

export const vereinAngeboteTitel = 'Deine Angebote';

export type AngebotTon = 'lila' | 'orange' | 'verlauf';

export const vereinAngebote: { icon: string; ton: AngebotTon; title: string; meta: string }[] = [
  { icon: 'users-white-20', ton: 'lila', title: 'Walking-Fußball Ü60', meta: 'Aktivität · Do 17 Uhr · 6 Plätze frei' },
  { icon: 'briefcase-33213f-20', ton: 'orange', title: 'Platzwart-Hilfe', meta: 'Kleiner Job · 14,60 € pro Stunde' },
  { icon: 'hand-white-20', ton: 'verlauf', title: 'Helfer fürs Sommerfest', meta: 'Ehrenamt · 1 Tag im Sommer' },
];

export const vereinButton = '+ Angebot erstellen';
