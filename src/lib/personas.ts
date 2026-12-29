import ingePhoto from '../assets/images/1314240ea1.jpg';
import lenaPhoto from '../assets/images/0c54a484b7.jpg';
import peterPhoto from '../assets/images/22c4ffd067.jpg';
import rolfPhoto from '../assets/images/1ef0fb39cb.jpg';
import sabinePhoto from '../assets/images/0dd7c6db1c.jpg';
import { istVorlage } from './beispiel';
import { addDays, today } from './dates';
import { offerById } from './offers';
import { demoPeople, getState, initial, newPerson, update, type PersonaId, type Person, type Proposal, type Published, type State } from './store';

/** Die fünf Personas aus dem Projekt „DigEn“ (AROUND_CS2_Personas). Andere Beispielpersonen gibt es im Prototyp nicht. */
export const personas: { id: PersonaId; name: string; age: number; photo: string; type: string; text: string; start: string; siehst: string; probier: string[] }[] = [
  { id: 'lena', name: 'Lena Schneider', age: 36, photo: lenaPhoto, type: 'Sucht für andere aus', text: 'Projektmanagerin und Mutter mit wenig Zeit. Sucht für ihre Tochter Mia, für Oma Inge und Papa Rolf.', start: '05-swipen',
    siehst: 'Die Wischkarten. Oben wählt Lena, für wen sie sucht: Mia, Oma Inge oder Papa Rolf.', probier: ['Oben auf „Papa Rolf“ tippen.', 'Bei einer Karte auf „Ja“ tippen oder nach rechts wischen.', 'Den Vorschlag abschicken. Danach als Rolf antworten.'] },
  { id: 'rolf', name: 'Rolf Becker', age: 66, photo: rolfPhoto, type: 'Bekommt Vorschläge', text: 'Seit zwei Jahren in Rente. Kommt mit, wenn ihn jemand mitnimmt, sucht aber nicht selbst.', start: 'r1-fuer-mich',
    siehst: 'Die Vorschläge, die Lena für ihn ausgesucht hat. Rolf muss nichts suchen, nur antworten.', probier: ['Den Vorschlag von Lena lesen.', '„Annehmen“, „Ablehnen“ oder einen anderen Tag wählen.', 'Zu Lena wechseln: Unter „Termine“ steht seine Antwort.'] },
  { id: 'inge', name: 'Inge Müller', age: 86, photo: ingePhoto, type: 'Ohne Smartphone, per Anruf', text: 'Mag Karten, Musik und Gesellschaft. Lena ruft sie an und liest die Vorschläge vor.', start: 'd5-lena-ruft-oma-inge-an',
    siehst: 'Lenas Handy beim Anruf. Inge hat kein Smartphone, deshalb liest Lena ihr den Vorschlag vor.', probier: ['Die kurze Anleitung für das Gespräch lesen.', 'Einen Tag wählen, der Inge passt.', 'Eintragen, was Inge am Telefon sagt.'] },
  { id: 'sabine', name: 'Sabine Klein', age: 60, photo: sabinePhoto, type: 'Sucht für sich selbst', text: 'Arbeitet in der Bank, bald in Rente. Will Neues ausprobieren und ab und zu helfen.', start: '05-swipen',
    siehst: 'Die Wischkarten für sie selbst: Aktivitäten, kleine Jobs, Ehrenamt und Vereine.', probier: ['Oben zwischen Aktivitäten, Jobs und Ehrenamt wechseln.', 'Mit „Ja“ zusagen oder mit „Nein“ weiterblättern.', 'Peters Einladung öffnen und beantworten.'] },
  { id: 'peter', name: 'Peter Schmitt', age: 70, photo: peterPhoto, type: 'Bietet etwas an', text: 'Im Vorstand des Sportvereins. Sucht Mitmacher und helfende Hände.', start: '13-verein-uebersicht',
    siehst: 'Die Übersicht seines Vereins: eigene Angebote und wer zugesagt hat.', probier: ['Unten auf „Erstellen“ tippen.', 'In drei kurzen Schritten ein Angebot einstellen.', 'Danach findet Lena es beim Wischen für Papa Rolf.'] },
];

const sabine = (): Person => ({
  ...newPerson(), id: 'ich', name: 'Sabine Klein', relation: 'Ich', age: 60, ort: 'Saarbrücken', photo: sabinePhoto, me: true, status: 'dabei',
  interests: ['Wandern', 'Kultur', 'Helfen', 'Kinder'], km: 25,
});

const club = 'SV Homburg 1910 e.V.';
const peterOffers = (): Published[] => {
  const base = { kind: 'verein' as const, org: club, online: true, hours: '', wage: '' };
  const photo = (id: string) => [offerById(id)!.photo];
  return [
    { ...base, id: 'own-peter1', title: 'Gymnastik zum Mitmachen', description: 'Eine Stunde lockere Gymnastik in der Vereinshalle. Komm einmal vorbei und schau, ob es dir gefällt.', date: addDays(today(), 12), time: '10:00', place: 'Vereinshalle Homburg-Erbach', seats: 12, requirements: ['Begleitung willkommen'], photos: photo('v01') },
    { ...base, id: 'own-peter2', title: 'Boule und Kaffee am Vereinsheim', description: 'Wir spielen ein paar Runden Boule und trinken danach zusammen Kaffee. Kugeln sind da.', date: addDays(today(), 17), time: '14:30', place: 'Vereinsheim Homburg-Erbach', seats: 8, requirements: ['Gut zu Fuß'], photos: photo('v19') },
  ];
};

const forSabine = (): Proposal => ({
  id: 'd4', personId: 'ich', offerId: 'own-peter1', date: addDays(today(), 12), channel: 'WhatsApp', companion: false, status: 'gesendet', at: new Date(Date.now() - 36e5).toISOString(),
  message: 'Sabine, komm doch mal zum Mitmachen vorbei. Ganz ohne Mitgliedschaft!', from: { name: 'Peter', photo: peterPhoto },
});

const OWN = 'around-eigenes-konto';

/**
 * Den Prototyp mit den Augen einer Persona öffnen. Alle Personas teilen sich dieselben Vorschläge und Angebote:
 * Was Lena vorschlägt, kann Rolf annehmen, und Peter sieht die Zusage. Ein eigenes Konto wird vorher gesichert.
 */
export function enterPersona(id: PersonaId) {
  const s = getState();
  if (!s.persona && s.user.kontakt) localStorage.setItem(OWN, JSON.stringify(s));
  const fresh = !s.persona;
  const world: State = fresh ? { ...initial(), published: peterOffers() } : s;
  if (fresh) world.proposals = [...world.proposals, forSabine()];
  const [mia, rolf, inge] = ['mia', 'rolf', 'inge'].map((x) => {
    const demo = demoPeople.find((p) => p.id === x)!, alt = fresh ? undefined : s.people.find((p) => p.id === x);
    // Ältere gespeicherte Stände kennen die Angaben zur Beweglichkeit noch nicht.
    return alt ? { ...alt, abilities: Object.keys(alt.abilities).length ? alt.abilities : demo.abilities } : demo;
  });
  const p = personas.find((x) => x.id === id)!;
  const lena = { vorname: 'Lena Schneider', kontakt: 'lena.schneider@mail.de', photo: lenaPhoto };
  const me = s.people.find((x) => x.id === 'ich' && x.name === 'Sabine Klein') ?? sabine();
  const byId: Record<PersonaId, Partial<State>> = {
    lena: { role: 'angehoerige', user: lena, people: [mia, inge, rolf], activeId: 'mia' },
    rolf: { role: 'empfaenger', user: lena, people: [mia, inge, rolf], activeId: 'rolf' },
    inge: { role: 'angehoerige', user: lena, people: [mia, inge, rolf], activeId: 'inge', proposalId: world.proposals.find((x) => x.personId === 'inge' && x.status === 'anruf')?.id ?? world.proposals.find((x) => x.personId === 'inge')?.id ?? '' },
    sabine: { role: 'selbst', user: { vorname: p.name, kontakt: 'sabine.klein@mail.de', photo: sabinePhoto }, people: [me], activeId: 'ich' },
    peter: {
      role: 'anbieter', user: { vorname: p.name, kontakt: 'peter.schmitt@mail.de', photo: peterPhoto }, people: [mia, inge, rolf, me], activeId: 'rolf',
      provider: { kind: 'verein', name: club, register: 'VR 1910', contact: p.name, email: 'peter.schmitt@mail.de', phone: '06841 12345', cc: '49', ort: 'Homburg', plan: 'Verein', verified: true },
    },
  };
  // Peters Verein gehört nur Peter: Alle anderen bieten höchstens selbst etwas an
  const provider = s.persona === id ? s.provider : null;
  const offer = s.persona !== id && istVorlage(world.offer) ? null : world.offer;
  update({ ...world, provider, offer, ...byId[id], persona: id, category: 'aktivitaet', kidsArt: 'einmal', loggedIn: true, loggedOut: false });
}

/** Eigenes Konto wiederherstellen, das beim Wechsel in eine Persona gesichert wurde. `match` prüft die Zugangsdaten. */
export function restoreOwn(match: (kontakt: string) => boolean): boolean {
  try {
    const own = JSON.parse(localStorage.getItem(OWN) ?? 'null') as State | null;
    if (!own || !match(own.user.kontakt)) return false;
    update({ ...own, persona: '', loggedIn: true, loggedOut: false });
    return true;
  } catch {
    return false;
  }
}
/** Gibt es ein gesichertes eigenes Konto? */
export const ownName = () => {
  try {
    return (JSON.parse(localStorage.getItem(OWN) ?? 'null') as State | null)?.user.vorname ?? '';
  } catch {
    return '';
  }
};
export const clearOwn = () => localStorage.removeItem(OWN);
