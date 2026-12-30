import { offers } from '../data/offers/offers';
import type { Category, KidsArt, OfferItem } from '../data/offers/types';
import fallback from '../assets/images/486531f329.jpg';
import { addDays, dateIn, today } from './dates';
import { distance } from './places';
export { addDays, today };
import { activePerson, getState, type Person, type Published, type State } from './store';

export const categories: { id: Category; label: string; single: string }[] = [
  { id: 'aktivitaet', label: 'Aktivitäten', single: 'Aktivität' },
  { id: 'job', label: 'Jobs', single: 'Kleiner Job' },
  { id: 'ehrenamt', label: 'Ehrenamt', single: 'Ehrenamt' },
  { id: 'verein', label: 'Vereine', single: 'Verein' },
  { id: 'kinder', label: 'Kinder', single: 'Für Kinder' },
];
export const kidsArten: { id: KidsArt; label: string; single: string }[] = [
  { id: 'einmal', label: 'Ausprobieren', single: 'Einmal ausprobieren' },
  { id: 'hobby', label: 'Hobbys', single: 'Hobby' },
  { id: 'zusammen', label: 'Jung & Alt', single: 'Für Jung und Alt' },
  { id: 'job', label: 'Jobs', single: 'Job für Jugendliche' },
];

const files = import.meta.glob<string>('../assets/offers/*.{jpg,webp,png}', { eager: true, import: 'default' });
const photos = Object.fromEntries(Object.entries(files).map(([p, url]) => [p.split('/').pop()!.replace(/\.\w+$/, ''), url]));

export type Offer = OfferItem & { photo: string; own?: boolean; online?: boolean; /** Anbieter von AROUND geprüft: zeigt das Siegel */ geprueft?: boolean; seats?: number; /** Kein Wohnort bekannt: keine Entfernung zeigen */ noKm?: boolean; /** Volle Adresse, nur bei privaten Angeboten: erst nach der Zusage zeigen */ address?: string };

const everyText = { woche: 'Jeden', zweiwochen: 'Alle zwei Wochen am', monat: 'Einmal im Monat, erster Termin' };
/** „Jeden Dienstag, 18:00 bis 19:30 Uhr, ab 5. Januar“ */
const repeatText = (p: Published) => {
  if (!p.repeat || p.repeat === 'einmal') return undefined;
  const day = fmt(p.date, { weekday: 'long' }), start = fmt(p.date, { day: 'numeric', month: 'long' });
  const at = `${p.time}${p.end ? ` bis ${p.end}` : ''} Uhr`;
  return p.repeat === 'monat' ? `${everyText.monat} ${day}, ${start}, ${at}` : `${everyText[p.repeat]} ${day}, ${at}, ab ${start}`;
};

/** Private Anbieter: „Uwe B.“ statt des vollen Namens */
const shortName = (n: string) => n.trim().replace(/^(\S+)\s.*?(\S)\S*$/, '$1 $2.');

/** `teen`: Es wird für ein Kind gesucht; Jobs unter 18 erscheinen dann im Reiter „Jobs“. */
const fromPublished = (p: Published, teen = false): Offer => {
  const days = Math.round((new Date(p.date + 'T00:00').getTime() - new Date(new Date().toDateString()).getTime()) / 864e5);
  const category = p.category ?? (p.kind === 'firma' ? 'job' : 'aktivitaet');
  const job = category === 'job';
  const teenJob = job && teen && !!p.minAge && p.minAge < 18;
  const every = job ? undefined : repeatText(p);
  // Privat: vor der Zusage nur der Ort, ohne Straße und Hausnummer.
  const town = () => {
    const zip = /\b\d{5}\s+([^,]+)/.exec(p.place);
    if (zip) return zip[1].trim();
    const parts = p.place.split(',').map((t) => t.trim()).map((t) => /\d+\s*[a-z]?\s+(\p{L}{3}[^\d]*)$/u.exec(t)?.[1] ?? t);
    const street = /\d|stra(ß|ss)e|str\.|weg\b|gasse\b|allee\b|platz\b|\bring\b|haus\b|\bbei\b|^(am|an|im|in|auf|zum|zur|unter)\s/i;
    return parts.filter((t) => t && !street.test(t)).pop() ?? 'In deiner Nähe';
  };
  const privat = p.kind === 'privat';
  // Kinder und Jung & Alt erscheinen bei der Suche für Kinder.
  const kids = !job && !!p.audience && p.audience !== 'erwachsene';
  const regular = [`${p.hours.replace('.', ',')} Std. pro Woche`, p.workTime?.trim(), p.start?.trim() && `Beginn: ${p.start.trim()}`].filter(Boolean).join(' · ');
  return {
    id: p.id, category: kids || teenJob ? 'kinder' : category, art: teenJob ? 'job' : kids ? (p.audience === 'gemeinsam' ? 'zusammen' : every ? 'hobby' : 'einmal') : undefined, ages: teenJob ? [p.minAge!, 17] : kids ? p.ages : undefined, title: p.title, org: privat ? shortName(p.org) : p.org, place: privat ? town() : p.place, address: privat ? p.place : undefined, km: 1,
    inDays: job || every ? undefined : days, time: job || every ? undefined : p.time, end: job || every ? undefined : p.end || undefined, regular: job ? regular : every, ride: p.ride,
    price: job ? `${p.wage.replace('.', ',')} € pro Stunde` : p.price ? `${p.price.replace('.', ',')} €` : 'Kostenlos', interests: p.interests?.length ? (p.interests as OfferItem['interests']) : offers.find((o) => o.id === p.gallery)?.interests ?? [], about: p.description || 'Neues Angebot aus deiner Nähe.',
    needs: p.requirements.join(', ') || 'Keine besonderen Voraussetzungen.', hint: 'Etwas Neues in der Nähe', photo: p.photos[0] || photos[p.gallery ?? (job ? 'j23' : 'a18')] || fallback, own: true, online: p.online && !p.paused, geprueft: !!p.online && !privat, seats: job ? undefined : p.seats,
  };
};

const all: Offer[] = offers.map((o) => ({ ...o, photo: photos[o.id] ?? fallback, geprueft: true }));

/** Alle Angebote: eigene veröffentlichte zuerst, dann die festen. Entfernung vom Wohnort von `p` aus. */
export const allOffers = (s: State = getState(), p: Person = activePerson(s)): Offer[] => [...s.published.map((x) => fromPublished(x, p.kids)), ...all].map((o) => ({ ...o, km: distance(p.ort, o.place, o.km), noKm: !p.ort?.trim() }));
export const offerById = (id: string, s: State = getState(), p?: Person): Offer | undefined => allOffers(s, p).find((o) => o.id === id);

const matches = (p: Person, o: Offer) => o.interests.filter((i) => p.interests.includes(i));

/** Passt das Alter des Kindes? Ohne Altersangabe am Angebot immer. */
const forAge = (p: Person, o: Offer) => !p.kids || !o.ages || p.age === undefined || (p.age >= o.ages[0] && p.age <= o.ages[1]);
/** „4 bis 10 Jahre“ */
export const agesText = (o: Offer) => o.ages && `${o.ages[0]} bis ${o.ages[1]} Jahre`;

/** Alle Angebote einer Kategorie im Umkreis der Person, passende zuerst (auch schon gewischte). */
export function poolFor(p: Person, c: Category, s: State = getState(), art?: KidsArt): Offer[] {
  return allOffers(s, p)
    // Eigene Angebote erscheinen erst, wenn der Anbieter geprüft ist.
    .filter((o) => o.category === c && o.km <= p.km && (!o.own || o.online) && forAge(p, o) && (!art || o.art === art)
      // Das eigene Angebot schlägt man sich nicht selbst vor (Beispielpersonen teilen sich eine Welt).
      && !(o.own && p.me && s.provider && !s.persona))
    .map((o, i) => ({ o, i, score: (o.own ? 100 : 0) + matches(p, o).length }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.o);
}
/** Was noch nicht gewischt wurde. */
export const deckFor = (p: Person, c: Category, s: State = getState(), art?: KidsArt): Offer[] => poolFor(p, c, s, art).filter((o) => !(s.seen[p.id] ?? []).includes(o.id) && !s.proposals.some((x) => x.personId === p.id && x.offerId === o.id && x.status !== 'abgesagt'));

const and = (l: string[]) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1]);
/** Warum das Angebot passt, aus den echten Interessen der Person. */
export function reasonFor(p: Person, o: Offer): string {
  const m = matches(p, o).filter((i) => !(p.kids && i === 'Kinder'));
  const far = o.noKm ? (o.ride ? 'Mit Fahrdienst.' : '') : `${o.km <= 5 ? 'Nur ' : ''}${km(o)} entfernt${o.ride ? ', mit Fahrdienst' : ''}.`;
  return `${m.length ? `${p.me ? 'Du magst' : 'Mag'} ${and(m)}.` : p.kids && o.ages ? 'Passt zum Alter und ist mal etwas Neues.' : 'Mal etwas Neues.'} ${far}`.trim();
}
export const km = (o: { km: number }) => `${String(o.km).replace('.', ',')} km`;
/** „Treffpunkt · 2,4 km“, ohne Wohnort nur der Text. */
export const withKm = (text: string, o: Offer) => (o.noKm ? text : `${text} · ${km(o)}`);

// ---------- Geld und Kontakt ----------
/** Was es kostet bzw. bringt, so wie es auch die Person sieht, die den Vorschlag bekommt. */
export const costText = (o: Offer) =>
  o.category === 'ehrenamt'
    ? `Ehrenamtlich, ohne Bezahlung${o.price.includes('Fahrtkosten') ? '. Fahrtkosten werden erstattet' : ''}`
    : o.category !== 'job' && o.art !== 'job' && o.price.includes('€') ? `Kostet ${o.price}` : o.price;

/** „etwa 253 €“ aus Stundenlohn und Stunden pro Woche; null, wenn sich die Stunden nicht lesen lassen. */
export function monthlyPay(o: Offer): string | null {
  const num = (x: string) => Number(x.replace(',', '.'));
  const hours = /(\d+(?:,\d+)?)(?:\s*(?:-|–|bis)\s*(\d+(?:,\d+)?))?\s*(?:Std\.|Stunden) pro Woche/.exec(o.regular ?? '');
  const wage = /(\d+(?:,\d+)?)\s*€/.exec(o.price);
  if ((o.category !== 'job' && o.art !== 'job') || !hours || !wage) return null;
  const [low, high] = [hours[1], hours[2]].map((h) => h && Math.round(num(wage[1]) * num(h) * 4.33));
  return `etwa ${low}${high ? ` bis ${high}` : ''} €`;
}

const firstNames = ['Anna', 'Thomas', 'Julia', 'Michael', 'Claudia', 'Stefan', 'Martina', 'Jürgen'];
const lastNames = ['Weber', 'Becker-Holz', 'Schulz', 'Hoffmann', 'Lang', 'Zimmer', 'Kraus', 'Fuchs', 'Braun'];
/** Erfundene Ansprechperson, für jedes Angebot immer dieselbe. */
export function contactFor(o: Offer) {
  const n = [...o.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return { name: `${firstNames[n % firstNames.length]} ${lastNames[n % lastNames.length]}`, phone: `06841 555 01${String(n % 100).padStart(2, '0')}` };
}

// ---------- Termine ----------
/** Datum des Angebots (yyyy-mm-dd) oder undefined bei regelmäßigen Angeboten. Feste Angebote weichen Feiertagen aus. */
export const dateOf = (o: Offer) => (o.inDays === undefined ? undefined : o.own ? addDays(today(), o.inDays) : dateIn(o.inDays));

const fmt = (date: string, opt: Intl.DateTimeFormatOptions) => new Date(date + 'T00:00').toLocaleDateString('de-DE', opt);
/** „Do, 15. April“ */
export const shortDate = (date: string) => fmt(date, { weekday: 'short', day: 'numeric', month: 'long' }).replace('.,', ',');
/** „Donnerstag, 15. April“ */
export const longDate = (date: string) => fmt(date, { weekday: 'long', day: 'numeric', month: 'long' });
/** „Do, 15. April · 17:00 Uhr“ oder der Text für regelmäßige Angebote. `date` überschreibt den Termin. */
export const whenText = (o: Offer, date?: string) => {
  const d = date ?? dateOf(o);
  return d ? `${shortDate(d)}${o.time ? ` · ${o.time} Uhr` : ''}` : o.regular ?? 'Termin nach Absprache';
};
export const timeText = (o: Offer) => (o.time ? (o.end ? `${o.time} bis ${o.end} Uhr` : `${o.time} Uhr`) : '');
