import { firstName, genitive, useStore, type Person } from '../../../lib/store';
import s from './person.module.css';

/** Kennzeichnet Screens, die auf dem Handy der Person erscheinen (nicht, wenn man selbst die Person ist oder sie ansieht). */
export function PhonePill({ person }: { person: Person }) {
  const empfaenger = useStore().role === 'empfaenger';
  if (person.me || empfaenger) return null;
  return <p className={s.pill}>{genitive(firstName(person.name)).toUpperCase()} HANDY · VORSCHAU</p>;
}
