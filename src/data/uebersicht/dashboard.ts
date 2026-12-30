import { preis } from '../angebote/preise';
import type { Link } from './shared';

export const dashboardLogo: Link = { to: 'e1-preise-fuer-anbieter' };

export const dashboardStadt = { name: 'Stadt Homburg', lizenz: 'Kommunen-Lizenz' };

export const dashboardNavigation: { icon: string; label: string; active?: boolean }[] = [
  { icon: 'home-b35f00-18', label: 'Übersicht', active: true },
  { icon: 'users-white-18', label: 'Alter & Teilnahme' },
  { icon: 'pin-white-18', label: 'Stadtteile' },
  { icon: 'star-white-18', label: 'Angebote & Anbieter' },
  { icon: 'msg-white-18', label: 'Feedback' },
  { icon: 'euro-white-18', label: 'Lizenz & Rechnung' },
];

export const dashboardBeispiel = 'Beispieldaten: Alle Zahlen sind erfunden.';

export const dashboardDatenschutz = 'Beispieldaten · Nur anonyme Summen, keine einzelnen Personen';

export const dashboardKopf = {
  titel: 'Quartiersbericht',
  untertitel: 'Wie gut erreicht AROUND die Menschen in Homburg, vom Kind bis ins hohe Alter?',
  button: { icon: 'send-white-16', label: 'Bericht für den Stadtrat' },
};

export const dashboardKennzahlen: { icon: string; value: string; label: string; note: string; hervorgehoben?: boolean }[] = [
  { icon: 'users-white-18', value: '412', label: 'aktive Menschen', note: '+18 % zum Vormonat', hervorgehoben: true },
  { icon: 'check-b35f00-18', value: '1.236', label: 'Teilnahmen', note: 'davon 64 % mit Familie' },
  { icon: 'star-b35f00-18', value: '58', label: 'Angebote von 31 Anbietern', note: '12 Vereine · 6 Firmen · 13 Privatpersonen' },
  { icon: 'smile-b35f00-18', value: '71 %', label: 'kommen wieder', note: 'Ø Bewertung 4,6 / 5' },
];

export const stadtteile = {
  titel: 'Teilnahmen nach Stadtteil',
  zeilen: [
    { label: 'Homburg-Mitte', value: 388, ton: 'orange' },
    { label: 'Erbach', value: 301, ton: 'orange' },
    { label: 'Bruchhof-Sanddorf', value: 214, ton: 'orange' },
    { label: 'Einöd', value: 152, ton: 'orange' },
    { label: 'Kirrberg', value: 109, ton: 'orange' },
    { label: 'Jägersburg', value: 72, ton: 'lila' },
  ] as { label: string; value: number; ton: 'orange' | 'lila' }[],
};

/** Die 412 aktiven Menschen nach Alter; Personen ergeben 412, Prozente 100. */
export const altersgruppen = {
  titel: 'Wer macht mit?',
  zeilen: [
    { label: '0 bis 17 Jahre', personen: 74, prozent: 18 },
    { label: '18 bis 49 Jahre', personen: 119, prozent: 29 },
    { label: '50 bis 74 Jahre', personen: 148, prozent: 36 },
    { label: 'ab 75 Jahre', personen: 71, prozent: 17 },
  ],
};

export const nutzung = {
  titel: 'Was wird genutzt?',
  segmente: [
    { text: 'Aktivitäten 62 %', prozent: 62, farbe: 'orange' },
    { text: 'Kleine Jobs 21 %', prozent: 21, farbe: 'lila' },
    { text: 'Ehrenamt 17 %', prozent: 17, farbe: 'hellOrange' },
  ] as { text: string; prozent: number; farbe: 'orange' | 'lila' | 'hellOrange' }[],
};

export const handlungsbedarf = {
  icon: 'info-5b3fa8-18',
  titel: 'Handlungsbedarf',
  text: 'Jägersburg: nur 3 Angebote für Ü80, Fahrdienst fehlt. 41 Personen haben „Fahrdienst nötig“ angegeben.',
};

export const dashboardLizenz = {
  icon: 'euro-b35f00-18',
  text: `Kommunen-Lizenz ${preis.kommune} / Jahr · inkl. Quartiersberichte, eigene Angebote und Schulung für Senioren- und Familienbeauftragte`,
};
