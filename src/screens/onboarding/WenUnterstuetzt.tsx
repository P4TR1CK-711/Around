// A5 Wen unterstützt du?
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { wenUnterstuetzt as d } from '../../data/onboarding/begleitung';
import { kontakte } from '../../lib/kontakte';
import { addPerson, firstName, newPerson, personById, removePerson, update, updatePerson, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { getFlow, resetFlow, setFlow, type Mode } from './flow';
import { ModeCard } from './parts/ModeCard';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { SchonDabei } from './parts/SchonDabei';
import { Label, Lead, Title } from './parts/Text';
import s from './WenUnterstuetzt.module.css';

export const routes = { 'a5-wen-unterstuetzt-du': WenUnterstuetzt };

export default function WenUnterstuetzt() {
  const { go } = useNav();
  const [mode, setMode] = useState<Mode>(getFlow().mode === 'bearbeiten' ? 'profil' : (getFlow().mode as Mode));
  const state = useStore();
  // Über „Zurück“ gekommen: Der gerade gewählte Kontakt bleibt gewählt.
  const [offen] = useState(() => { const p = personById(getFlow().id); return p?.kontakt && p.status === 'entwurf' ? p : undefined; });
  const [kontakt, setKontakt] = useState(offen?.name ?? '');
  const [relation, setRelation] = useState(offen?.relation ?? '');
  const liste = kontakte(state, offen?.id);
  const gewaehlt = liste.find((k) => k.name === kontakt);

  const uebernehmen = () => {
    if (!gewaehlt) return;
    if (offen && offen.name === gewaehlt.name) {
      updatePerson(offen.id, { relation });
    } else {
      if (offen) removePerson(offen.id);
      resetFlow();
      const id = newPerson().id;
      addPerson({ ...gewaehlt, id, relation: gewaehlt.kids ? 'Kind' : relation });
      setFlow({ id, mode: 'profil' });
    }
    if (!gewaehlt.kids) return go('a7-einverstaendnis-einholen');
    resetFlow();
    update({ category: 'kinder' });
    go('05-swipen');
  };
  const next = () => {
    if (gewaehlt) return uebernehmen();
    // Nur eine noch nicht gefragte Person wird weiter bearbeitet, sonst beginnt eine neue.
    const current = personById(getFlow().id);
    if (current?.kontakt && current.status === 'entwurf') removePerson(current.id);
    if (current && (current.kontakt || current.status !== 'entwurf')) resetFlow();
    setFlow({ mode });
    go('a6-profil-anlegen');
  };
  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label={d.header} />
      <Title>{d.title}</Title>
      <Lead>{d.text}</Lead>
      {liste.length > 0 && (
        <>
          <SchonDabei kontakte={liste} value={kontakt} relation={relation} onRelation={setRelation}
            onSelect={(n) => { setKontakt(n); setRelation(liste.find((k) => k.name === n)?.relation ?? ''); }} />
          <Label>Oder neu anlegen</Label>
        </>
      )}
      <div role="radiogroup" aria-label={d.title} className={s.list}>
        {d.modes.map((m) => <ModeCard key={m.id} {...m} selected={!gewaehlt && m.id === mode} onSelect={() => { setKontakt(''); setMode(m.id as Mode); }} />)}
      </div>
      <div className={s.note}>
        <div className={s.noteRow}>
          <span className={s.noteIcon}><Icon name={d.note.icon} /></span>
          <p className={s.noteText}>{d.note.text}</p>
        </div>
      </div>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{gewaehlt ? `Weiter mit ${firstName(gewaehlt.name)}` : d.next}</Button>
    </Screen>
  );
}
