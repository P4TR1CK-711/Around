// B4 Was traust du dir zu?
import { useState } from 'react';
import { Button } from '../../components/Button';
import { ChipSelect, Segmented } from '../../components/form/Fields';
import { zutrauen as d, schrittLabels, REGISTRIERUNG_SCHRITTE } from '../../data/angebote/registrierung';
import { personById, updatePerson, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { getSenior, setSenior } from '../onboarding/flow';
import { GroupCard } from './parts/GroupCard';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Lead } from './parts/Text';
import s from './B2Handynummer.module.css';

export const routes = { 'b4-was-traust-du-dir-zu': B4WasTraustDuDirZu };

export default function B4WasTraustDuDirZu() {
  const { go } = useNav();
  const state = useStore();
  const [abilities, setAbilities] = useState(() => getSenior(state).abilities);
  const [tried, setTried] = useState(false);
  const save = (id: string, v: string[]) => {
    const next = { ...abilities, [id]: v };
    setAbilities(next);
    setSenior(state, { abilities: next });
  };
  const next = () => {
    setTried(true);
    if (!abilities.unterwegs?.length) return document.getElementById('g-unterwegs')?.focus();
    if (personById('ich')) updatePerson('ich', { abilities });
    go('b5-interessen');
  };
  return (
    <ScreenFrame gap={12}>
      <StepHeader back="back" label={schrittLabels[3]} progress={{ current: 3, total: REGISTRIERUNG_SCHRITTE }} />
      <Heading size={28}>{d.title}</Heading>
      <Lead size={16}>{d.lead}</Lead>
      {d.groups.map((g) => (
        <GroupCard key={g.id} icon={g.icon} title={g.id === 'unterwegs' ? `${g.title} · eins wählen` : g.title}>
          <ChipSelect
            id={`g-${g.id}`}
            label={g.title}
            multi={g.id !== 'unterwegs'}
            options={g.chips.map((label) => ({ label }))}
            value={abilities[g.id] ?? []}
            onChange={(v) => save(g.id, v)}
            error={tried && g.id === 'unterwegs' && !abilities.unterwegs?.length ? 'Bitte wähle, wie du am besten unterwegs bist.' : null}
          />
        </GroupCard>
      ))}
      <GroupCard icon={d.companyIcon} title={d.companyTitle}>
        <Segmented label={d.companyTitle} options={d.company} value={abilities.begleitung?.[0] ?? d.company[0]} onChange={(v) => save('begleitung', [v])} />
      </GroupCard>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{d.action}</Button>
    </ScreenFrame>
  );
}
