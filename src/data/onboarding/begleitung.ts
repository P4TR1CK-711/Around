import { images } from './images';

export type Mode = { id: string; icon: string; title: string; text: string };

export const wenUnterstuetzt = {
  header: 'Familie & Freunde',
  title: 'Für wen möchtest du Schönes finden?',
  text: 'Du kannst mehrere Menschen hinzufügen, zum Beispiel dein Kind und deine Oma.',
  modes: [
    { id: 'kind', icon: 'smile-b35f00-34', title: 'Mein Kind', text: 'Von 0 bis 17 Jahren. Du suchst aus und meldest dein Kind direkt an.' },
    { id: 'profil', icon: 'user-b35f00-24', title: 'Oma, Opa oder jemand anderes', text: 'Du legst ein Profil an und suchst aus, die Person entscheidet per WhatsApp, SMS oder Anruf.' },
    { id: 'einladen', icon: 'send-6e6475-24', title: 'Jemanden kurz einladen', text: 'Du brauchst nur Name und Handynummer. Die Person sagt über einen Link zu.' },
  ] satisfies Mode[],
  note: { icon: 'shield-b35f00-20', text: 'Erwachsene entscheiden immer selbst. Für dein Kind entscheidest du.' },
  next: 'Weiter',
};

