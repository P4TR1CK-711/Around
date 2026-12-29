import type { ToggleData } from './types';

/** Registrierung „Für mich selbst“, B1 bis B6. */
export const REGISTRIERUNG_SCHRITTE = 5;

export const schrittLabels = [1, 1, 2, 3, 4, 5].map((n) => `Schritt ${n} von 5`);

export const lesbarkeit = {
  title: 'Wie gut kannst du das hier lesen?',
  toggles: [
    { label: 'Texte vorlesen lassen', on: false },
    { label: 'Starke Kontraste', on: false },
  ] satisfies ToggleData[],
  hint: 'Die Einstellung gilt sofort in der ganzen App.',
  back: '02-rolle-waehlen',
};

export const handynummer = {
  title: 'Wie lautet deine Handynummer?',
  lead: 'Später prüfen wir deine Nummer mit einem Code per SMS. Danach kann es losgehen.',
  noticeIcon: 'phone-b35f00-22',
  notice: 'Lieber anrufen? 0681 123 45 (Beispielnummer) – wir helfen dir beim Einrichten.',
  action: 'Code schicken',
};

export const ueberMich = {
  title: 'Erzähl uns kurz von dir',
  distanceLabel: 'Wie weit darf es weg sein?',
  distances: ['2 km', '5 km', '10 km', '20 km'],
  action: 'Weiter',
};

export const zutrauen = {
  title: 'Was passt gut zu dir?',
  lead: 'Damit wir nur Passendes vorschlagen. Kein Anbieter sieht deine Angaben.',
  groups: [
    { id: 'unterwegs', icon: 'walk-b35f00-20', title: 'Zu Fuß unterwegs', chips: ['Gut zu Fuß', 'Kurze Strecken', 'Rollator', 'Rollstuhl'] },
    { id: 'gern', icon: 'sparkles-b35f00-20', title: 'Gern dabei', chips: ['Bewegung', 'Knobeln & Lernen', 'Ruhiges'] },
  ],
  companyIcon: 'users-b35f00-20',
  companyTitle: 'Lieber mit Begleitung?',
  company: ['Allein okay', 'Gern begleitet'],
  action: 'Weiter',
};

export const interessen = {
  title: 'Was macht dir Freude?',
  lead: 'Tippe alles an, was dich interessiert.',
  kindsLabel: 'Was darf es sein?',
  action: 'Weiter',
};

export const vertrauensperson = {
  title: 'Möchtest du jemanden dazuholen?',
  lead: 'Eine Vertrauensperson kann für dich mitsuchen. Entscheiden tust immer du.',
  icon: 'users-b35f00-24',
  cardTitle: 'Zum Beispiel deine Tochter',
  cardText: 'Die Einladung kommt per WhatsApp oder SMS.',
  invite: 'Einladung schicken',
  skip: 'Später, ich starte allein',
  next: '05-swipen',
};
