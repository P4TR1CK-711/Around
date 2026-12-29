export type Category = 'aktivitaet' | 'job' | 'ehrenamt' | 'verein' | 'kinder';

/** Fester Wortschatz für Interessen; Personen und Angebote benutzen dieselben Wörter. */
export const INTERESTS = ['Sport', 'Fußball', 'Wandern', 'Radfahren', 'Tanzen', 'Werkeln', 'Garten', 'Tiere', 'Kochen', 'Kaffee & Kuchen', 'Karten & Spiele', 'Singen & Musik', 'Lesen', 'Kultur', 'Computer & Handy', 'Kinder', 'Helfen'] as const;
/** Interessen für Kinder; eigene Auswahl, damit Eltern keine Erwachsenen-Themen sehen. */
export const KIDS_INTERESTS = ['Sport', 'Fußball', 'Schwimmen', 'Klettern', 'Tanzen', 'Singen & Musik', 'Basteln & Malen', 'Lesen', 'Theater', 'Tiere', 'Natur', 'Forschen', 'Kochen', 'Karten & Spiele'] as const;
export type Interest = (typeof INTERESTS)[number] | (typeof KIDS_INTERESTS)[number];

/** Reiter für Kinder: einmal ausprobieren, regelmäßiges Hobby, gemeinsam mit Oma und Opa, Jobs für Jugendliche ab 13 */
export type KidsArt = 'einmal' | 'hobby' | 'zusammen' | 'job';

export type OfferItem = {
  /** a.., j.., e.., v.., k.. mit laufender Nummer. Das Foto heißt genauso. */
  id: string;
  category: Category;
  /** Nur Kinderangebote: Alter von bis und Art */
  ages?: [number, number];
  art?: KidsArt;
  title: string;
  /** Anbieter, z. B. „SV Homburg 1910 e.V.“ */
  org: string;
  /** Treffpunkt mit Ort */
  place: string;
  km: number;
  /** Fester Termin: in so vielen Tagen ab heute … */
  inDays?: number;
  /** … um diese Uhrzeit (HH:MM) bis `end` */
  time?: string;
  end?: string;
  /** Regelmäßig oder flexibel statt fester Termin, z. B. „2–4 Std. pro Woche, Zeit frei wählbar“ */
  regular?: string;
  /** „Kostenlos“, „5 €“, „14,60 € pro Stunde“ */
  price: string;
  interests: Interest[];
  /** Zwei Sätze Beschreibung */
  about: string;
  /** Voraussetzung / gut zu wissen, ein Satz */
  needs: string;
  /** Fahrdienst möglich */
  ride?: boolean;
  /** Hinweis für die Überraschung, ohne den Titel zu verraten, z. B. „Bewegung draußen“ */
  hint: string;
};
