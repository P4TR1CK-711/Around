import { preis } from './preise';
import type { OfferTypeData } from './types';

/** Betrag und „€“ bleiben in einer Zeile. */
const nb = (p: string) => p.replace(' ', '\u00a0');

// C1 Wer bietet an?
export const werBietetAn = {
  headerLabel: 'Angebot erstellen',
  title: 'Wer bietet etwas an?',
  types: [
    { kind: 'privat', icon: 'home-b35f00-24', title: 'Privatperson', text: `Spieleabend, Spaziergang oder Gartenhilfe. 2 Angebote kostenlos, mehr für ${nb(preis.plus)} im Monat.` },
    { kind: 'verein', icon: 'users-6e6475-24', title: 'Verein', text: `Aktivitäten, Mitmachen im Verein und Ehrenamt. ${nb(preis.verein)} im Jahr.` },
    { kind: 'firma', icon: 'store-6e6475-24', title: 'Unternehmen', text: `Jobs, Minijobs und Aushilfen. ${nb(preis.firma)} pro Anzeige.` },
    { kind: 'kommune', icon: 'building-b35f00-20', title: 'Gemeinde oder Stadt', text: `Infoabende, Treffs und Ehrenamt. ${nb(preis.kommune)} im Jahr.` },
  ] satisfies (OfferTypeData & { kind: string })[],
  checkIcon: 'check-b35f00-22-2',
  noticeIcon: 'shield-b35f00-20-3',
  notice: 'Jedes Angebot wird vor dem Start von AROUND geprüft.',
  priceLink: { icon: 'euro-b35f00-18', chevron: 'chevr-b35f00-18', text: 'Was kostet das? Alle Preise ansehen', to: 'e1-preise-fuer-anbieter' },
  kommuneLink: 'Kommunen: Preise und Beispiel ansehen',
  action: 'Weiter',
};

// C2 Privatperson: eigenes Angebot
export const privatAngebot = {
  headerLabel: 'Als Privatperson',
};

// C3 Unternehmen: Minijob
export const unternehmenAngebot = {
  headerLabel: 'Als Unternehmen',
  company: { icon: 'store-b35f00-22', badgeIcon: 'shield-b35f00-14' },
  price: `${preis.firma} pro Anzeige · 30 Tage sichtbar`,
};

// C4 Vorschau & Prüfung
export const vorschau = {
  headerLabel: 'Vorschau',
  title: 'So sehen andere dein Angebot',
  noticeIcon: 'shield-b35f00-20-3',
  notice: 'Wir prüfen dein Angebot, meist in unter 24 Stunden.',
  publishLabel: 'Veröffentlichen',
  publishFirm: `Für ${preis.firma} veröffentlichen`,
  payFirm: 'Du zahlst erst nach der Prüfung, per Rechnung.',
  payPackage: 'Im Jahrespaket enthalten',
  saveLabel: 'Änderungen veröffentlichen',
  addressNote: 'Die genaue Adresse sehen Teilnehmende erst nach der Zusage.',
  editLabel: 'Bearbeiten',
};
