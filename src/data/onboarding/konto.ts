import { images } from './images';

export const start = {
  photo: images.vereinsheim,
  title: 'Gemeinsam Neues entdecken. Direkt um die Ecke.',
  text: 'Aktivitäten, kleine Jobs und Ehrenamt für Menschen ab 50. Such für dich selbst oder für jemanden, den du magst.',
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
