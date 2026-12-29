import { images } from './images';

export const start = {
  photo: images.familie,
  title: 'Gemeinsam Neues entdecken. Direkt um die Ecke.',
  text: 'Aktivitäten, Hobbys, kleine Jobs und Ehrenamt in deiner Nähe. Für wen suchst du?',
  zieleTitel: 'Für wen suchst du?',
  anbieten: 'Etwas anbieten: für Vereine, Firmen und Gemeinden',
  ziele: [
    { id: 'kind', icon: 'smile-b35f00-34', label: 'Mein Kind' },
    { id: 'angehoerige', icon: 'users-b35f00-24', label: 'Oma & Opa' },
    { id: 'selbst', icon: 'user-b35f00-24', label: 'Mich selbst' },
  ],
  kosten: 'Kostenlos für dich und deine Familie. Kein Abo.',
  create: { label: 'Konto erstellen', to: 'a2-konto-erstellen' },
  login: { label: 'Ich habe schon ein Konto', to: 'a3-anmelden' },
};

export const kontoErstellen = {
  header: 'Konto erstellen',
  title: 'Schön, dass du da bist!',
  consent: 'Ich akzeptiere die Nutzungsbedingungen und den Datenschutz.',
  next: { label: 'Weiter', to: 'a4-bestaetigen' },
  social: ['Mit Apple', 'Mit Google'],
};

export const anmelden = {
  header: 'Anmelden',
  title: 'Willkommen zurück',
  forgot: 'Passwort vergessen?',
  tip: { title: 'Tipp', text: 'Angehörige können auch per Anruf oder Link mitmachen. Sie brauchen kein eigenes Konto.' },
  next: 'Anmelden',
};

export const bestaetigen = { header: 'Fast geschafft', next: '02-rolle-waehlen' };
