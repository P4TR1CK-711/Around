export type Role = {
  id: string;
  icon: string;
  title: string;
  text: string;
  to: string;
};

export const rolle = {
  title: 'Für wen suchst du zuerst?',
  lead: 'Du kannst später jederzeit weitere Menschen hinzufügen.',
  roles: [
    {
      id: 'kind',
      icon: 'smile-b35f00-34',
      title: 'Für mein Kind',
      text: 'Hobbys und Erlebnisse von 0 bis 17. Du suchst aus und meldest an.',
      to: 'a6-profil-anlegen',
    },
    {
      id: 'angehoerige',
      icon: 'users-b35f00-24',
      title: 'Für Oma, Opa oder andere',
      text: 'Für Eltern, Großeltern, Nachbarn oder Freunde, die selbst nicht suchen.',
      to: 'a5-wen-unterstuetzt-du',
    },
    {
      id: 'selbst',
      icon: 'user-b35f00-24',
      title: 'Für mich selbst',
      text: 'Aktivitäten, kleine Jobs und Ehrenamt in meiner Nähe.',
      to: 'b1-gut-lesbar',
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
