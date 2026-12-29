// A5 Wen unterstützt du?
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { wenUnterstuetzt as d } from '../../data/onboarding/begleitung';
import { personById } from '../../lib/store';
import { useNav } from '../../nav';
import { getFlow, resetFlow, setFlow, type Mode } from './flow';
import { ModeCard } from './parts/ModeCard';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Lead, Title } from './parts/Text';
import s from './WenUnterstuetzt.module.css';

export const routes = { 'a5-wen-unterstuetzt-du': WenUnterstuetzt };

export default function WenUnterstuetzt() {
  const { go } = useNav();
  const [mode, setMode] = useState<Mode>(getFlow().mode === 'bearbeiten' ? 'profil' : (getFlow().mode as Mode));
  const next = () => {
    // Nur eine noch nicht gefragte Person wird weiter bearbeitet, sonst beginnt eine neue.
    const current = personById(getFlow().id);
    if (current && current.status !== 'entwurf') resetFlow();
    setFlow({ mode });
    go('a6-profil-anlegen');
  };
  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label={d.header} />
      <Title>{d.title}</Title>
      <Lead>{d.text}</Lead>
      <div role="radiogroup" aria-label={d.title} className={s.list}>
        {d.modes.map((m) => <ModeCard key={m.id} {...m} selected={m.id === mode} onSelect={() => setMode(m.id as Mode)} />)}
      </div>
      <div className={s.note}>
        <div className={s.noteRow}>
          <span className={s.noteIcon}><Icon name={d.note.icon} /></span>
          <p className={s.noteText}>{d.note.text}</p>
        </div>
      </div>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{d.next}</Button>
    </Screen>
  );
}
