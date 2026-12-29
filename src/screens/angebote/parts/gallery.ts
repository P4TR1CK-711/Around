import { offers } from '../../../data/offers/offers';
import type { Draft } from '../../../lib/store';

// Bildauswahl je Art des Angebots, aus den vorhandenen Angebotsfotos. Noch fehlende Dateien werden übersprungen.
const files = import.meta.glob<string>('../../../assets/offers/{a,e,j,k,v}*.jpg', { eager: true, import: 'default' });
export const photoUrl = (id: string) => files[`../../../assets/offers/${id}.jpg`];

type Info = Pick<Draft, 'kind' | 'category' | 'audience' | 'minAge'>;

/** Stichwort im Titel und das passende Bild. Die genauen Treffer stehen vorn, die allgemeinen hinten. */
const words: [id: string, label: string, words: RegExp][] = [
  // Jobs
  ['j28', 'Eisdiele', /\beis|eisdiele|kellner/i], ['k42', 'Eisdiele', /\beis|eisdiele|kellner/i], ['j29', 'Empfang', /empfang|hotel|rezeption/i], ['j30', 'Babysitten', /babysit|kinderbetreu/i], ['k46', 'Babysitten', /babysit|kinderbetreu/i],
  ['j31', 'Möbel aufbauen', /möbel|aufbau/i], ['j32', 'Reiterhof', /stall|pferd|reit/i], ['j33', 'Getränkestand', /getränk|ausschank|konzert/i], ['j34', 'Liefern mit dem Rad', /liefer|ausfahr|kurier/i], ['j35', 'Regale einräumen', /regal|einräum/i], ['j36', 'Fitnesskurs leiten', /fitness/i],
  ['k43', 'Prospekte austragen', /prospekt|zeitung|austrag/i], ['k44', 'Hunde ausführen', /hund|gassi/i], ['k45', 'Nachhilfe', /nachhilfe|hausaufgabe/i], ['k47', 'Helfen beim Turnen', /turn/i],
  // Erwachsene
  ['a28', 'Lesekreis', /lese|buch/i], ['a29', 'Line Dance', /line ?dance/i], ['a30', 'Pasta', /pasta|nudel/i], ['a31', 'Schatzsuche', /geocach/i], ['a32', 'Quizabend', /quiz/i], ['a33', 'Frühstück', /frühstück/i], ['a34', 'Kanufahren', /kanu|paddel/i], ['a35', 'Karaoke', /karaoke/i], ['a36', 'Elterncafé', /eltern/i],
  ['v28', 'Volleyball', /volleyball/i], ['v29', 'Rudern', /ruder/i], ['v30', 'Badminton', /badminton/i], ['v31', 'Klettern', /kletter/i], ['v32', 'Rockchor', /rock/i], ['v33', 'Selbstverteidigung', /selbstverteidigung/i], ['v34', 'Brettspiele', /brettspiel/i], ['v35', 'Lauftreff', /lauftreff|jogg/i], ['v36', 'Kochclub', /koch/i],
  // Ehrenamt
  ['e28', 'Fußball trainieren', /fu(ß|ss)ball|trainer/i], ['e29', 'Ausflug im Rollstuhl', /rollstuhl/i], ['e30', 'Kröten retten', /kröte|amphib/i], ['e31', 'Renovieren', /renovier|streich/i], ['e32', 'Kochen für andere', /koch/i], ['e33', 'Zeitung schreiben', /zeitung|redaktion/i], ['e34', 'Kulturabend', /kultur/i], ['e35', 'Radwege prüfen', /radweg/i], ['e36', 'Stricken', /strick|mütze/i],
  // Kinder
  ['k28', 'Parkour', /parkour/i], ['k29', 'Reiten', /reit|pony|pferd/i], ['k30', 'Gitarre', /gitarre/i], ['k31', 'Basketball', /basketball/i], ['k32', 'Nähen', /näh/i], ['k33', 'Sterne gucken', /stern/i], ['k34', 'Theater', /theater/i], ['k35', 'Zaubern', /zauber/i], ['k36', 'Fahrradtraining', /fahrrad/i],
  ['k37', 'Pizza backen', /pizza/i], ['k38', 'Kinderyoga', /yoga/i], ['k39', 'Angeln', /angel/i], ['k40', 'Stricken', /strick|häkel/i], ['k41', 'Vögel beobachten', /v(o|ö)gel/i], ['k48', 'Comics zeichnen', /comic|zeichn/i], ['k49', 'Videos drehen', /video|film/i], ['k50', 'Erste Hilfe', /erste hilfe/i], ['k51', 'Krabbelgruppe', /krabbel|baby/i], ['k52', 'Volleyball', /volleyball/i], ['k53', 'Tischtennis', /tischtennis/i], ['k54', 'Radtour', /radtour/i],
];

type Entry = [id: string, label: string, words: RegExp | null];
const SING = /chor|sing|musik|lied/i, CARDS = /karte|skat|romm|spiel|bingo|schach/i, COFFEE = /kaffee|kuchen|caf[eé]|\btee|erzähl|frühstück/i;
const SPORT = /sport|gymnastik|turn|yoga|fit|boule|kegel|volleyball|badminton|tischtennis|basketball/i, WALK = /wander|spazier|walking|\blauf/i, CRAFT = /bastel|strick|näh|häkel|mal(en|kurs)|aquarell|werk/i, BAKE = /back|brot|plätzchen/i;

/** Die ersten acht je Art: allgemein, mit Stichwörtern. */
const base = {
  verein: [['v25', 'Backen', BAKE], ['v02', 'Singen', SING], ['a10', 'Karten spielen', CARDS], ['a18', 'Kaffee trinken', COFFEE], ['v01', 'Sport', SPORT], ['v03', 'Wandern', WALK], ['a11', 'Basteln und Malen', CRAFT], ['a05', 'Boule', null]],
  privat: [['v25', 'Backen', BAKE], ['v02', 'Singen', SING], ['a10', 'Karten spielen', CARDS], ['a18', 'Kaffee trinken', COFFEE], ['v01', 'Sport', SPORT], ['a04', 'Spazieren', WALK], ['a24', 'Basteln und Stricken', CRAFT], ['a27', 'Garten und Grillen', /garten|grill|koch|essen/i]],
  firma: [['j02', 'Bäckerei', /bäck|back|brot/i], ['j08', 'Blumenladen', /blume|florist/i], ['j05', 'Garten', /garten|hecke|rasen|grün/i], ['j12', 'Büro', /büro|akten|empfang|telefon|buchhalt/i], ['j18', 'Küche', /küche|kantine|koch|spül/i], ['j16', 'Werkstatt und Baumarkt', /werkstatt|baumarkt|handwerk|hausmeister/i], ['j15', 'Marktstand', /markt|obst|gemüse/i], ['j23', 'Laden', /laden|verkauf|kasse|paket|lager|regal/i]],
  kommune: [['e21', 'Handy und Computer', /handy|smartphone|tablet|computer|digital/i], ['e07', 'Gesprächsrunde', /info|vortrag|beratung|sprechstunde|rente|treff|caf[eé]/i], ['a13', 'Rundgang durch die Stadt', /führung|rundgang|spazier/i], ['e06', 'Gemeinsam anpacken', /pflanz|baum|umwelt|müll|garten/i], ['e11', 'Stadtgeschichte', /archiv|geschichte|heimat/i], ['a03', 'Veranstaltung im Saal', /fest|bingo|feier|abend/i]],
  // Kleine Jobs bei Privatleuten
  nebenbei: [['j05', 'Garten', /garten|hecke|rasen|laub|schnee/i], ['j30', 'Babysitten', /babysit|kind/i], ['j31', 'Möbel aufbauen', /möbel|regal|schrank|werk/i], ['j23', 'Einkaufen', /einkauf|besorg|paket/i], ['j18', 'Küche', /küche|koch|spül|putz/i], ['j32', 'Tiere versorgen', /tier|katze|hund/i], ['j34', 'Fahren und liefern', /fahr|liefer/i], ['j12', 'Büro und Papiere', /büro|papier|computer|handy/i]],
  ehrenamt: [['e06', 'Gemeinsam anpacken', /pflanz|baum|umwelt|müll|garten/i], ['e07', 'Gesprächsrunde', /besuch|gespräch|zuhör|treff/i], ['e21', 'Handy und Computer', /handy|computer|digital/i], ['e29', 'Ausflüge begleiten', /ausflug|begleit/i], ['e32', 'Kochen für andere', /essen|tafel/i], ['e28', 'Sport anleiten', /sport/i], ['e31', 'Werkeln und streichen', /repar|bau/i], ['e11', 'Geschichte bewahren', /archiv|geschichte|heimat/i]],
  kinder: [['k11', 'Tanzen', /tanz/i], ['k13', 'Singen', /chor|sing|lied/i], ['k15', 'Malen', /\bmal|malen|aquarell/i], ['k20', 'Zoo und Tiere', /zoo|tier/i], ['k22', 'Brettspiele', CARDS], ['k24', 'Experimente', /experiment|forsch/i], ['k01', 'Basteln', CRAFT], ['k05', 'Backen', BAKE], ['k03', 'Fußball', /fu(ß|ss)ball/i], ['k02', 'Turnen', SPORT], ['k04', 'Vorlesen', /lesen|buch|bücher/i], ['k06', 'Im Wald', /wald|natur|wander/i], ['k09', 'Trommeln', /trommel|musik/i]],
} satisfies Record<string, Entry[]>;

const range = (p: string, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => p + String(from + i).padStart(2, '0'));
/** Abwechselnd aus mehreren Reihen, damit die Auswahl bunt bleibt. */
const mix = (...rows: string[][]) => Array.from({ length: Math.max(...rows.map((r) => r.length)) }, (_, i) => rows.flatMap((r) => r.slice(i, i + 1))).flat();

/** Alle Bilder, die zu diesem Angebot passen; die neuen zuerst. */
function pool({ kind, category, audience, minAge }: Info) {
  const all = (p: string) => [...range(p, 28, 36), ...range(p, 1, 27)];
  const job = category === 'job' || kind === 'firma';
  const kids = !job && category !== 'ehrenamt' && !!audience && audience !== 'erwachsene';
  const set = job ? (kind === 'firma' ? 'firma' : 'nebenbei') : kids ? 'kinder' : category === 'ehrenamt' ? 'ehrenamt' : kind;
  const extra = job ? mix(all('j'), minAge && minAge < 18 ? range('k', 42, 47) : [])
    : kids ? [...range('k', 28, 41), ...range('k', 48, 54), ...range('k', 1, 27)]
    : set === 'ehrenamt' ? all('e') : set === 'kommune' ? mix(all('e'), all('a')) : mix(all('v'), all('a'));
  return { set: set as keyof typeof base, ids: [...new Set([...(base[set as keyof typeof base] as Entry[]).map(([id]) => id), ...extra])].filter(photoUrl) };
}

const labelOf = (set: keyof typeof base, id: string) =>
  (base[set] as Entry[]).find((e) => e[0] === id)?.[1] ?? words.find((w) => w[0] === id)?.[1] ?? offers.find((o) => o.id === id)?.title ?? `Motiv ${id}`;

const standard: Record<keyof typeof base, string> = { verein: 'a18', privat: 'a18', firma: 'j23', kommune: 'e07', nebenbei: 'j05', ehrenamt: 'e06', kinder: 'k01' };

/** Vorauswahl nach einem Stichwort im Titel. */
function suggest(info: Info, title: string) {
  const { set, ids } = pool(info);
  const hit = words.find(([id, , w]) => ids.includes(id) && w.test(title)) ?? (base[set] as Entry[]).find(([id, , w]) => ids.includes(id) && w?.test(title));
  return hit?.[0] ?? standard[set];
}
/** Das gewählte Bild, wenn es zur Auswahl gehört, sonst der Vorschlag. */
export const galleryChoice = (info: Info, title: string, picked?: string) => (picked && pool(info).ids.includes(picked) ? picked : suggest(info, title));

/** Acht Bilder, aufgeklappt 24. Vorschlag und Wahl sind immer dabei. */
export function gallery(info: Info, title: string, picked: string | undefined, more: boolean) {
  const { set, ids } = pool(info);
  let shown = ids.slice(0, more ? 24 : 8);
  for (const id of [suggest(info, title), galleryChoice(info, title, picked)]) {
    if (!shown.includes(id)) shown = [id, ...shown.slice(0, -1)];
  }
  return shown.map((id) => ({ id, label: labelOf(set, id), url: photoUrl(id) }));
}
