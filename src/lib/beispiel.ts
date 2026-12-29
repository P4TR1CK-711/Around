/**
 * Fertige Beispielangaben für Lena: Wer sie im Prototyp auswählt, muss nichts tippen und kann überall gleich weiter.
 * Das eigene Konto bleibt davon unberührt. Alles lässt sich überschreiben.
 */
import sabinePhoto from '../assets/images/0dd7c6db1c.jpg';
import { addDays, today } from './dates';
import { getState, type Draft, type Person, type Provider, type ProviderKind } from './store';

const lena = () => getState().persona === 'lena';

const NUMMER = '0171 5550199';
const daten = { phone: NUMMER, ort: 'Homburg', geburtsjahr: '1990', trustName: 'Rolf Becker', trustPhone: '0171 3920012' };
export const lenaDaten = (): Partial<typeof daten> => (lena() ? daten : {});

/** Die nächste Person, die Lena anlegt. Ist sie schon da, bleibt das Formular leer. */
export function neuePerson(kid: boolean): Partial<Person> {
  const p: Partial<Person> = kid
    ? { name: 'Ben', age: 9, ort: 'Homburg', phone: NUMMER, relation: 'Kind', note: 'Kann schon schwimmen.', interests: ['Sport', 'Tiere'] }
    : { name: 'Sabine Klein', age: 60, ort: 'Saarbrücken', phone: '0171 3920034', relation: 'Freund:in', photo: sabinePhoto, interests: ['Wandern', 'Kultur', 'Helfen'],
      abilities: { unterwegs: ['Gut zu Fuß'], koerperlich: ['Mittel'], kopf: ['Geistig fit'], hinkommen: ['Mit Auto'] } };
  return lena() && !getState().people.some((x) => x.name === p.name) ? p : {};
}

/** Angaben für Lena als Anbieterin */
export function anbieterDaten(kind: ProviderKind): Partial<Provider> {
  if (!lena()) return {};
  const base = { phone: NUMMER, ort: 'Homburg', contact: 'Lena Schneider' };
  if (kind === 'verein') return { ...base, name: 'Nachbarschaftstreff Homburg e.V.', register: 'VR 2044' };
  if (kind === 'firma') return { ...base, name: 'Café Sonnenplatz', register: 'HRB 20441' };
  if (kind === 'kommune') return { ...base, name: 'Stadt Homburg', register: 'Seniorenbüro' };
  return base;
}

/** Titel der fertigen Angebote */
const TITEL = { job: 'Aushilfe im Café', sonst: 'Gemeinsam Kuchen backen' };
/** Unveränderte Vorlagen gehören Lena und wandern nicht zu Peter oder Sabine mit. */
export const istVorlage = (d: Draft | null) => !!d && !d.id && Object.values(TITEL).includes(d.title);

/** Ein fertiges Angebot. Wurde es schon veröffentlicht, beginnt das nächste leer. */
export function angebot(kind: ProviderKind): Partial<Draft> {
  const d: Partial<Draft> = kind === 'firma'
    ? { category: 'job', title: TITEL.job, description: 'Du hilfst am Nachmittag beim Servieren und Abräumen. Wir arbeiten dich in Ruhe ein.', place: 'Homburg', hours: '8', wage: '15,00', workTime: 'Di und Do, 14 bis 18 Uhr', start: 'ab sofort', requirements: ['Ohne Erfahrung'] }
    : { category: 'aktivitaet', title: TITEL.sonst, description: 'Wir backen zusammen einen Apfelkuchen und trinken danach Kaffee. Zutaten sind da, bring einfach gute Laune mit.', date: addDays(today(), 10), time: '15:00', end: '17:00', place: 'Homburg', requirements: ['Begleitung willkommen'] };
  return lena() && !getState().published.some((p) => p.title === d.title) ? d : {};
}
