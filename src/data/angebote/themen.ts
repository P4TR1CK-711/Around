import { INTERESTS, KIDS_INTERESTS, type Interest } from '../offers/types';

/** Stichwörter im Titel, die ein Thema nahelegen. Was nicht zur Zielgruppe passt, fällt weg. */
const words: [RegExp, Interest][] = [
  [/fu(ß|ss)ball/i, 'Fußball'], [/sport|gymnastik|turn|yoga|fitness|boule|kegel|training|volleyball|basketball|badminton|tischtennis|parkour/i, 'Sport'],
  [/wander|spazier|walking|lauftreff/i, 'Wandern'], [/fahrrad|radtour|e-bike|\brad\b/i, 'Radfahren'], [/tanz/i, 'Tanzen'],
  [/garten|hecke|rasen|pflanz|beet/i, 'Garten'], [/werk|repar|repair|möbel|renovier|streich|hausmeister/i, 'Werkeln'],
  [/bastel|mal(en|kurs)|aquarell|näh|strick|häkel|zeichn|comic/i, 'Basteln & Malen'], [/bastel|strick|häkel|näh/i, 'Werkeln'],
  [/tier|hund|katze|reit|pferd|\bzoo/i, 'Tiere'], [/koch|back|brot|pizza|küche|grill|pasta/i, 'Kochen'],
  [/kaffee|kuchen|caf[eé]|frühstück|\btee|eisdiele|kellner/i, 'Kaffee & Kuchen'], [/karte|skat|spiel|bingo|schach|quiz/i, 'Karten & Spiele'],
  [/chor|sing|musik|gitarre|trommel|karaoke/i, 'Singen & Musik'], [/lese|buch|bücher|nachhilfe/i, 'Lesen'],
  [/theater|zauber/i, 'Theater'], [/theater|museum|kino|führung|konzert|kultur/i, 'Kultur'], [/schwimm/i, 'Schwimmen'], [/kletter/i, 'Klettern'],
  [/natur|wald|vogel|vögel|angel/i, 'Natur'], [/experiment|forsch|stern/i, 'Forschen'], [/handy|computer|smartphone|tablet|digital|büro/i, 'Computer & Handy'],
  [/kinder|babysit|eltern|hausaufgaben/i, 'Kinder'], [/hilf|helf|aushilfe|nachbar|einkauf|fahrdienst/i, 'Helfen'],
];

export const topicOptions = (kids: boolean): readonly Interest[] => (kids ? KIDS_INTERESTS : INTERESTS);
/** Höchstens zwei Vorschläge aus dem Titel. */
export const suggestTopics = (title: string, kids: boolean) =>
  [...new Set(words.filter(([w, t]) => w.test(title) && topicOptions(kids).includes(t)).map(([, t]) => t as string))].slice(0, 2);
