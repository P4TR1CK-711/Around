import { images } from './images';

export type Mode = { id: string; icon: string; title: string; text: string };

export const wenUnterstuetzt = {
  header: 'Familie & Freunde',
  title: 'Für wen möchtest du Schönes finden?',
  text: 'Du kannst mehrere Menschen hinzufügen, zum Beispiel deine Eltern und Nachbarn.',
  modes: [
    { id: 'profil', icon: 'user-b35f00-24', title: 'Ich lege ein Profil an', text: 'Für alle, die nicht selbst suchen. Du suchst aus, die Person entscheidet per WhatsApp, SMS oder Anruf.' },
    { id: 'einladen', icon: 'send-6e6475-24', title: 'Ich lade die Person ein', text: 'Du brauchst nur Name und Handynummer. Die Person sagt über einen Link zu.' },
  ] satisfies Mode[],
  note: { icon: 'shield-b35f00-20', text: 'Niemand wird ohne Zustimmung angemeldet.' },
  next: 'Weiter',
};

