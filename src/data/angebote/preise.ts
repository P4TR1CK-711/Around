import type { PricePlanData } from './types';

// E1 Preise für Anbieter
export const preise = {
  headerLabel: 'Preise für Anbieter',
  title: 'Was kostet AROUND?',
  lead: 'Für Familien und alle, die suchen, ist AROUND immer kostenlos. Du zahlst erst, wenn wir dein Angebot geprüft haben, per Rechnung.',
  plans: [
    { icon: 'user-5b3fa8-22', title: 'Privatperson', text: 'Nachbarschaftsangebote, bis 2 gleichzeitig', price: '0 €', unit: 'kostenlos' },
    { icon: 'users-6e6475-24', title: 'Verein', text: 'Unbegrenzt Angebote, Vereinsprofil, Statistik', price: '60 €', unit: 'pro Jahr', badge: 'BELIEBT', featured: true },
    { icon: 'store-5b3fa8-22', title: 'Unternehmen', text: 'Minijobs & Firmen-Ehrenamt, 30 Tage sichtbar', price: '25 €', unit: 'pro Anzeige' },
    { icon: 'building-5b3fa8-22', title: 'Kommune', text: 'Quartiers-Dashboard, eigene Angebote, Berichte', price: '1.200 €', unit: 'pro Jahr' },
  ] satisfies PricePlanData[],
  provisionIcon: 'euro-5b3fa8-18',
  provision: 'Bezahlte Events (z. B. Kurs 15 €): 10 % Provision, nur wenn jemand teilnimmt.',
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
