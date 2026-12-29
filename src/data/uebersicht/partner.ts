import type { Link } from './shared';

export const partnerKopf = {
  zurueck: { label: 'Deine Kontakte', to: '15-deine-kontakte', t: 'none' } as { label: string } & Link,
  titel: 'Partner vor Ort',
  untertitel: 'Treffpunkte und Hilfe beim Einstieg',
};

export const partnerTreff = {
  name: 'Quartierstreff Bischmisheim',
  zeit: 'Offener Treff · Donnerstag, 15 Uhr',
  hinweis: 'Beispielstandort im Pilotgebiet',
};

export const partnerLizenz = {
  titel: 'AROUND-Partner',
  status: 'Lizenz aktiv · Demo',
  beschreibung: 'Lizenzzeichen für teilnehmende Einrichtungen',
};

export const partnerAnzeige = {
  badge: 'ANZEIGE',
  absender: 'Lokale Apotheke · Muster',
  titel: 'Pflanzliche Pflege',
  zeilen: ['Sortiment und Öffnungszeiten', 'bei deiner Apotheke ansehen.'],
  hinweis: 'Muster ohne Werbepartnerschaft',
};
