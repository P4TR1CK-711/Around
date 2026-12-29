import type { OfferTypeData } from './types';

// C1 Wer bietet an?
export const werBietetAn = {
  headerLabel: 'Angebot erstellen',
  title: 'Wer bietet etwas an?',
  types: [
    { kind: 'privat', icon: 'home-b35f00-24', title: 'Privatperson', text: 'Spieleabend, Gartenhilfe, Fahrgemeinschaft. Kostenlos.' },
    { kind: 'verein', icon: 'users-6e6475-24', title: 'Verein', text: 'Schnuppertraining, Chor, Treff. 60 € im Jahr.' },
    { kind: 'firma', icon: 'store-6e6475-24', title: 'Unternehmen', text: 'Minijobs und Aushilfen. 25 € pro Anzeige.' },
    { kind: 'kommune', icon: 'building-b35f00-20', title: 'Gemeinde oder Stadt', text: 'Infoabende, Treffs, Beratung. 1.200 € im Jahr.' },
  ] satisfies (OfferTypeData & { kind: string })[],
  checkIcon: 'check-b35f00-22-2',
  noticeIcon: 'shield-b35f00-20-3',
  notice: 'Jedes Angebot wird vor dem Start von AROUND geprüft.',
  priceLink: { icon: 'euro-b35f00-18', chevron: 'chevr-b35f00-18', text: 'Was kostet das? Preise für Verein, Firma, Kommune', to: 'e1-preise-fuer-anbieter' },
  kommuneLink: 'Kommunen: Preise und Beispiel ansehen',
  action: 'Weiter',
};

// C2 Privatperson: eigenes Angebot
export const privatAngebot = {
  headerLabel: 'Als Privatperson',
  requirementsLabel: 'Voraussetzungen',
  action: 'Weiter zur Vorschau',
};

// C3 Unternehmen: Minijob
export const unternehmenAngebot = {
  headerLabel: 'Als Unternehmen',
  company: { icon: 'store-b35f00-22', badgeIcon: 'shield-b35f00-14' },
  requirementsLabel: 'Voraussetzungen',
  priceIcon: 'euro-b35f00-16',
  price: '25 € pro Anzeige · 30 Tage sichtbar',
  action: 'Weiter zur Vorschau',
};

// C4 Vorschau & Prüfung
export const vorschau = {
  headerLabel: 'Vorschau',
  title: 'So sehen andere dein Angebot',
  noticeIcon: 'shield-b35f00-20-3',
  notice: 'Wir prüfen dein Angebot, meist in unter 24 Stunden.',
  publishLabel: 'Veröffentlichen',
  publishFirm: 'Für 25 € veröffentlichen',
  payFirm: 'Du zahlst erst nach der Prüfung, per Rechnung.',
  payPackage: 'Im Jahrespaket enthalten',
  saveLabel: 'Änderungen veröffentlichen',
  addressNote: 'Die genaue Adresse sehen Teilnehmende erst nach der Zusage.',
  editLabel: 'Bearbeiten',
};
