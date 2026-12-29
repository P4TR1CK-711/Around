// 04a Was traut sich die Person zu?
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { ChipSelect, Segmented } from '../../components/form/Fields';
import { wasKannRolf as d } from '../../data/onboarding/rolfProfil';
import { photoOf } from '../../lib/live';
import { activePerson, firstName, updatePerson, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { Photo } from './parts/Photo';
import { Screen, Spacer } from './parts/Screen';
import { ProgressBars, StepHeader } from './parts/StepHeader';
import s from './WasKannRolf.module.css';

export const routes = { '04a-was-kann-rolf': WasKannRolf };

/** Unterwegs schließt sich gegenseitig aus, der Rest ist Mehrfachauswahl. Unterwegs und Hinkommen braucht „Weiter“, sonst „Überspringen“. */
const single = new Set(['unterwegs']);
const needed = new Set(['unterwegs', 'hinkommen']);
const questions: Record<string, [string, string]> = { unterwegs: ['unterwegs ist', 'unterwegs bist'], hinkommen: ['hinkommt', 'hinkommst'] };

export default function WasKannRolf() {
  const { go } = useNav();
  const state = useStore();
  const p = activePerson(state);
  const sel = (id: string) => p.abilities[id] ?? [];
  const save = (id: string, v: string[]) => updatePerson(p.id, { abilities: { ...p.abilities, [id]: v } });
  const [tried, setTried] = useState(false);
  const missing = d.groups.filter((g) => needed.has(g.id) && !sel(g.id).length);
  const next = () => {
    setTried(true);
    // Erst nach dem Zeichnen der Fehlermeldung ist die Gruppe fokussierbar.
    if (missing.length) setTimeout(() => document.getElementById(`g-${missing[0].id}`)?.focus(), 0);
    else go('04-was-passt-zu-rolf');
  };
  return (
    <Screen variant="flow" gap={8} padTop={52}>
      <StepHeader to="back" label="Schritt 1 von 2" />
      <ProgressBars total={2} done={1} />
      <div className={s.person}>
        <Photo src={photoOf(p)} className={s.photo} />
        <div className={s.personText}>
          <p className={s.title}>{p.me ? 'Wie bist du unterwegs?' : `Wie ist ${firstName(p.name)} unterwegs?`}</p>
          <p className={s.subtitle}>{[p.me ? firstName(p.name) : p.name, p.age && `${p.age} Jahre`].filter(Boolean).join(', ') + (p.ort ? ` · ${p.ort}` : '')}</p>
        </div>
      </div>
      {d.groups.map((g) => (
        <div key={g.id} className={s.group}>
          <div className={s.groupHead}>
            <span className={s.groupIcon}><Icon name={g.icon} /></span>
            <p className={s.groupTitle}>{g.title}{single.has(g.id) && <span className={s.hint}> · eins wählen</span>}</p>
          </div>
          {g.chips && (
            <ChipSelect
              id={`g-${g.id}`}
              size="sm"
              label={g.title}
              options={g.chips.map((label) => ({ label }))}
              value={sel(g.id)}
              multi={!single.has(g.id)}
              onChange={(v) => save(g.id, v)}
              error={tried && needed.has(g.id) && !sel(g.id).length ? `Bitte wähle, wie ${p.me ? `du ${questions[g.id][1]}` : `${firstName(p.name)} ${questions[g.id][0]}`}.` : null}
            />
          )}
          {g.options && <Segmented label={g.title} options={g.options} value={sel(g.id)[0] ?? ''} onChange={(v) => save(g.id, [v])} />}
        </div>
      ))}
      <div className={s.groupHead}>
        <span className={s.privacyIcon}><Icon name={d.privacy.icon} /></span>
        <p className={s.privacy}>{d.privacy.text}</p>
      </div>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>Weiter</Button>
      <button type="button" className={s.skip} onClick={() => go('04-was-passt-zu-rolf')}>Überspringen</button>
    </Screen>
  );
}
