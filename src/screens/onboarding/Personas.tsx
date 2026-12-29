// P1 Beispielpersonen: die fünf Personas aus dem Projekt
import { ownName, personas, restoreOwn } from '../../lib/personas';
import { firstName, getState, useStore } from '../../lib/store';
import { Button } from '../../components/Button';
import { useNav } from '../../nav';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Lead, Title } from './parts/Text';
import s from './Personas.module.css';

export const routes = { 'p1-personas': Personas };

export default function Personas() {
  const { go, als } = useNav();
  const { persona } = useStore();
  // Nur in einer Persona-Ansicht ist die Sicherung aktuell.
  const own = persona ? ownName() : '';

  const back = () => {
    if (!restoreOwn(() => true)) return;
    const { role, provider, people } = getState();
    // Wer schon jemanden angelegt hat, kommt direkt zu den Vorschlägen
    go(role === 'selbst' || (role === 'angehoerige' && people.some((p) => !p.demo)) ? '05-swipen' : role === 'anbieter' && provider ? '13-verein-uebersicht' : '02-rolle-waehlen');
  };

  return (
    <Screen variant="flow" gap={12}>
      <StepHeader to="back" label="Beispielpersonen" />
      <Title>Als wen möchtest du AROUND ansehen?</Title>
      <Lead size={16}>Jede Person benutzt AROUND anders und sieht andere Seiten. Was Lena vorschlägt, kann Rolf annehmen.</Lead>
      <ul className={s.list}>
        {personas.map((p) => (
          <li key={p.id}>
            <button type="button" className={`${s.card} ${p.id === persona ? s.on : ''}`} aria-current={p.id === persona || undefined} onClick={() => als(p.id)}>
              <span className={s.photo} style={{ backgroundImage: `url("${p.photo}")` }} />
              <span className={s.text}>
                <span className={s.name}>{p.name}, {p.age}</span>
                <span className={s.tag}>{p.type}</span>
                <span className={s.about}>{p.text}</span>
                <span className={s.about}><b>Du siehst:</b> {p.siehst}</span>
                {p.id === persona && <span className={s.current}>Gerade ausgewählt</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Spacer />
      {own && <Button kind="secondary" onClick={back}>{`Zurück zu meinem Konto (${firstName(own)})`}</Button>}
    </Screen>
  );
}
