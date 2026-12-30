import type { PricePlanData } from './types';

/** Preise, die an mehreren Stellen stehen. */
export const preis = { plus: '5,99 €', verein: '100 €', firma: '25 €', kommune: '1.200 €' };
/** Titel des bezahlten Plans für Privatpersonen; so steht er auch in `provider.plan`. */
export const PLUS = 'Privat Plus';

// E1 Preise für Anbieter
export const preise = {
  headerLabel: 'Preise für Anbieter',
  title: 'Was kostet AROUND?',
  lead: 'Suchen ist für alle immer kostenlos. Zahlen musst du erst, wenn wir dein Angebot geprüft haben, per Rechnung.',
  plans: [
    { icon: 'user-5b3fa8-22', title: 'Privatperson', text: 'Angebote für Nachbarn, bis 2 gleichzeitig', price: '0 €', unit: 'kostenlos' },
    { icon: 'user-5b3fa8-22', title: PLUS, text: 'Mehr als 2 Angebote gleichzeitig', price: preis.plus, unit: 'pro Monat' },
    { icon: 'users-6e6475-24', title: 'Verein', text: 'Angebote ohne Limit, Vereinsprofil, Zusagen im Blick', price: preis.verein, unit: 'pro Jahr', badge: 'BELIEBT', featured: true },
    { icon: 'store-5b3fa8-22', title: 'Unternehmen', text: 'Jobs und Minijobs, 30 Tage sichtbar', price: preis.firma, unit: 'pro Anzeige' },
    { icon: 'building-5b3fa8-22', title: 'Kommune', text: 'Quartiers-Dashboard, eigene Angebote, Berichte', price: preis.kommune, unit: 'pro Jahr' },
  ] satisfies PricePlanData[],
  provisionIcon: 'euro-5b3fa8-18',
  provision: 'Bezahlte Events (z. B. Kurs 15 €): 10 % Provision, nur wenn jemand teilnimmt.',
};

// E2 Anbieter verifizieren
export const verifizierung = {
  headerLabel: 'Schritt 3 von 3 · Prüfung',
  progress: { current: 3, total: 3 },
  title: 'Wir prüfen jeden Anbieter',
  lead: 'Damit Familien AROUND vertrauen können. Angebote kannst du schon vorbereiten, online gehen sie nach der Prüfung.',
  seal: { icon: 'shield-white-20', title: 'Siegel „Geprüfter Anbieter“', text: 'Erscheint nach der Prüfung auf jedem Angebot. Nach Beschwerden sperren wir sofort.' },
  action: 'Weiter zur Übersicht',
};
