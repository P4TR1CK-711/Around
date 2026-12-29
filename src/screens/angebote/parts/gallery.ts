import type { ProviderKind } from '../../../lib/store';

// Kleine Bildauswahl je Anbieterart, aus den vorhandenen Angebotsfotos.
const files = import.meta.glob<string>('../../../assets/offers/{a,e,j,v}*.jpg', { eager: true, import: 'default' });
export const photoUrl = (id: string) => files[`../../../assets/offers/${id}.jpg`];

/** Bild, Name fürs Vorlesen, Stichwörter im Titel. Die Reihenfolge entscheidet beim Treffer. */
type Pick = [id: string, label: string, words: RegExp | null];

const SING = /chor|sing|musik|lied/i, CARDS = /karte|skat|romm|spiel|bingo|schach/i, COFFEE = /kaffee|kuchen|caf[eé]|\btee|erzähl|frühstück/i;
const SPORT = /sport|gymnastik|turn|yoga|fit|boule|kegel/i, WALK = /wander|spazier|walking|\blauf/i, CRAFT = /bastel|strick|näh|häkel|mal(en|kurs)|aquarell|werk/i, BAKE = /back|brot|plätzchen/i;

const galleries: Record<ProviderKind, Pick[]> = {
  verein: [['v25', 'Backen', BAKE], ['v02', 'Singen', SING], ['a10', 'Karten spielen', CARDS], ['a18', 'Kaffee trinken', COFFEE], ['v01', 'Sport', SPORT], ['v03', 'Wandern', WALK], ['a11', 'Basteln und Malen', CRAFT], ['a05', 'Boule', null]],
  privat: [['v25', 'Backen', BAKE], ['v02', 'Singen', SING], ['a10', 'Karten spielen', CARDS], ['a18', 'Kaffee trinken', COFFEE], ['v01', 'Sport', SPORT], ['a04', 'Spazieren', WALK], ['a24', 'Basteln und Stricken', CRAFT], ['a27', 'Garten und Grillen', /garten|grill|koch|essen/i]],
  firma: [['j02', 'Bäckerei', /bäck|back|brot/i], ['j08', 'Blumenladen', /blume|florist/i], ['j05', 'Garten', /garten|hecke|rasen|grün/i], ['j12', 'Büro', /büro|akten|empfang|telefon|buchhalt/i], ['j18', 'Küche', /küche|kantine|koch|spül/i], ['j16', 'Werkstatt und Baumarkt', /werkstatt|baumarkt|handwerk|hausmeister/i], ['j15', 'Marktstand', /markt|obst|gemüse/i], ['j23', 'Laden', /laden|verkauf|kasse|paket|lager|regal/i]],
  kommune: [['e21', 'Handy und Computer', /handy|smartphone|tablet|computer|digital/i], ['e07', 'Gesprächsrunde', /info|vortrag|beratung|sprechstunde|rente|treff|caf[eé]/i], ['a13', 'Rundgang durch die Stadt', /führung|rundgang|spazier/i], ['e06', 'Gemeinsam anpacken', /pflanz|baum|umwelt|müll|garten/i], ['e11', 'Stadtgeschichte', /archiv|geschichte|heimat/i], ['a03', 'Veranstaltung im Saal', /fest|bingo|feier|abend/i]],
};
const standard: Record<ProviderKind, string> = { verein: 'a18', privat: 'a18', firma: 'j23', kommune: 'e07' };

export const gallery = (kind: ProviderKind) => galleries[kind].map(([id, label]) => ({ id, label, url: photoUrl(id) }));
/** Vorauswahl nach einem Stichwort im Titel. */
export const suggestPhoto = (kind: ProviderKind, title: string) => galleries[kind].find(([, , words]) => words?.test(title))?.[0] ?? standard[kind];
