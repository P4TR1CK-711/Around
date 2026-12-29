/**
 * Beispiel-Kontakte, die schon bei AROUND sind: Wer jemanden hinzufügt, muss dann kein Profil neu anlegen.
 * Es sind die Personen aus dem Projekt; ein echtes Adressbuch wird nicht gelesen.
 */
import sabinePhoto from '../assets/images/0dd7c6db1c.jpg';
import peterPhoto from '../assets/images/22c4ffd067.jpg';
import { demoPeople, firstName, newPerson, type Person, type State } from './store';

const beispiel = (id: string): Partial<Person> => {
  const { demo: _demo, id: _id, ...p } = demoPeople.find((x) => x.id === id)!;
  return p;
};
const wege = (hinkommen: string) => ({ unterwegs: ['Gut zu Fuß'], koerperlich: ['Mittel'], kopf: ['Geistig fit'], hinkommen: [hinkommen] });

const liste: Partial<Person>[] = [
  beispiel('rolf'),
  beispiel('inge'),
  { name: 'Sabine Klein', relation: 'Freund:in', age: 60, ort: 'Saarbrücken', phone: '0171 3920034', photo: sabinePhoto, interests: ['Wandern', 'Kultur', 'Helfen'], abilities: wege('Mit Auto') },
  { name: 'Peter Schmitt', relation: 'Nachbar:in', age: 70, ort: 'Homburg', phone: '0171 3920056', photo: peterPhoto, interests: ['Sport', 'Karten & Spiele', 'Helfen'], abilities: wege('Mit Auto') },
  beispiel('mia'),
];

export type Kontakt = Omit<Person, 'id'>;

/** Alle Kontakte, die man noch nicht hat und die man nicht selbst ist. `behalten`: gerade gewählte Person, noch nicht gefragt. */
export const kontakte = (s: State, behalten = ''): Kontakt[] =>
  liste
    .map((k) => ({ ...newPerson(), ...k, status: k.kids ? ('dabei' as const) : ('entwurf' as const), kontakt: true }))
    .filter((k) => (k.kids || k.name !== s.user.vorname) && !s.people.some((p) => p.id !== behalten && p.name === k.name && firstName(p.name)));
