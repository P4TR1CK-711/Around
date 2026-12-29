export type Role = {
  id: string;
  icon: string;
  title: string;
  text: string;
  to: string;
};

export const rolle = {
  title: 'Wie möchtest du AROUND nutzen?',
  roles: [
    {
      id: 'selbst',
      icon: 'user-b35f00-24',
      title: 'Für mich selbst',
      text: 'Aktivitäten, kleine Jobs und Ehrenamt in meiner Nähe.',
      to: 'b1-gut-lesbar',
    },
    {
      id: 'angehoerige',
      icon: 'users-b35f00-24',
      title: 'Für Angehörige oder andere',
      text: 'Für Eltern, Großeltern, Nachbarn oder Freunde, die selbst nicht suchen.',
      to: 'a5-wen-unterstuetzt-du',
    },
    {
      id: 'anbieter',
      icon: 'store-b35f00-22',
      title: 'Ich biete etwas an',
      text: 'Für Privatpersonen, Vereine, Firmen und Gemeinden.',
      to: 'c1-wer-bietet-an',
    },
  ] satisfies Role[],
  next: 'Weiter',
};
