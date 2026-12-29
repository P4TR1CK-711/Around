import { personas } from '../lib/personas';
import { firstName, useStore } from '../lib/store';
import { useNav } from '../nav';
import s from './PersonaBar.module.css';

/** Schmale Leiste über jedem Screen, solange man eine Beispielperson ansieht. Liegt im freien Statusleisten-Rand der Screens. */
export function PersonaBar() {
  const { slug, go } = useNav();
  const { persona } = useStore();
  const p = personas.find((x) => x.id === persona);
  // Nicht auf der Auswahl selbst und nicht bei Anmeldung und Einladung
  if (!p || /^(p1|a\d|e3)/.test(slug)) return null;
  return (
    <div className={s.bar}>
      <div className={s.pill}>
        <span className={s.text}>{persona === 'inge' ? 'Du siehst Lenas Anruf bei Inge' : `Du siehst AROUND als ${firstName(p.name)}`}</span>
        <button type="button" className={s.switch} onClick={() => go('p1-personas')}>Wechseln</button>
      </div>
    </div>
  );
}
