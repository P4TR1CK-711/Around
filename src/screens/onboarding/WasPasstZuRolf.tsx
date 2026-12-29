// 04 Was passt zur Person?
import { useState } from 'react';
import { Button } from '../../components/Button';
import { ChipSelect, Segmented, Slider } from '../../components/form/Fields';
import { INTERESTS, KIDS_INTERESTS } from '../../data/offers/types';
import { categories } from '../../lib/offers';
import { activePerson, firstName, update, updatePerson, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { Screen, Spacer } from './parts/Screen';
import { ProgressBars, StepHeader } from './parts/StepHeader';
import { Title } from './parts/Text';
import s from './WasPasstZuRolf.module.css';

export const routes = { '04-was-passt-zu-rolf': WasPasstZuRolf };

/** Was schon mit 0 bis 3 Jahren Spaß macht */
const klein: string[] = ['Schwimmen', 'Tanzen', 'Singen & Musik', 'Basteln & Malen', 'Lesen', 'Tiere', 'Natur'];
const surprises = ['Alles zeigen', 'Ein bisschen', 'Überraschung'];

export default function WasPasstZuRolf() {
  const { go } = useNav();
  const state = useStore();
  const p = activePerson(state);
  const first = firstName(p.name);
  const kinds = categories.filter((c) => c.id !== 'kinder');
  const chosenKinds = kinds.filter((c) => p.kinds.includes(c.id));
  const km = Math.min(30, p.km);
  const [tried, setTried] = useState(false);
  // Schrittzähler nur beim ersten Ausfüllen eines Erwachsenen; Kinder haben nur diesen Schritt.
  const [steps] = useState(() => !p.kids && !p.interests.length);
  const next = () => {
    setTried(true);
    if (!p.interests.length) return document.getElementById('interessen')?.focus();
    if (p.kids) {
      update({ category: 'kinder' });
      return go('05-swipen');
    }
    if (!chosenKinds.length) return document.getElementById('arten')?.focus();
    update({ category: chosenKinds[0].id });
    go('05-swipen');
  };
  return (
    <Screen variant="card" gap={12}>
      <StepHeader to="back" label={steps ? 'Schritt 2 von 2' : 'Interessen & Umkreis'} />
      {steps && <ProgressBars total={2} done={2} />}
      <Title size={26}>{p.me ? 'Was passt zu dir?' : `${p.kids ? `Was macht ${first} Spaß?` : `Was passt zu ${first}?`}`}</Title>
      <div className={s.section}>
        <p className={s.sectionTitle}>Interessen</p>
        <ChipSelect id="interessen" multi label="Interessen" options={(p.kids ? KIDS_INTERESTS.filter((i) => (p.age ?? 6) > 3 || klein.includes(i) || p.interests.includes(i)) : INTERESTS).map((label) => ({ label }))} value={p.interests} onChange={(interests) => updatePerson(p.id, { interests })} error={tried && !p.interests.length ? 'Bitte wähle mindestens ein Interesse.' : null} />
      </div>
      {!p.kids && <div className={s.section}>
        <p className={s.sectionTitle}>Was darf es sein?</p>
        <ChipSelect
          id="arten"
          multi
          label="Was darf es sein?"
          options={kinds.map((c) => ({ label: c.label }))}
          value={chosenKinds.map((c) => c.label)}
          onChange={(labels) => updatePerson(p.id, { kinds: kinds.filter((c) => labels.includes(c.label)).map((c) => c.id) })}
          error={tried && !chosenKinds.length ? 'Bitte wähle mindestens eine Art.' : null}
        />
      </div>}
      <div className={s.section}>
        <div className={s.radiusRow}>
          <p className={s.radiusTitle}>Umkreis</p>
          <p className={s.radiusValue}>bis {km} km</p>
        </div>
        <Slider label="Umkreis in Kilometern" min={1} max={30} value={km} onChange={(v) => updatePerson(p.id, { km: v })} valueText={`bis ${km} Kilometer`} />
      </div>
      {!p.kids && <div className={s.section}>
        <p className={s.sectionTitle}>{p.me ? 'Wie viel Überraschung magst du?' : `Wie viel Überraschung mag ${first}?`}</p>
        <p className={s.note}>{p.me ? 'Bei einer Überraschung siehst du nur Tag und Ort.' : `Bei einer Überraschung sieht ${first} nur Tag und Ort.`}</p>
        <Segmented label="Überraschung" options={surprises} value={p.surprise} onChange={(surprise) => updatePerson(p.id, { surprise })} />
        <p className={s.note}>
          {p.surprise === 'Alles zeigen'
            ? 'Alles ist sichtbar: was, wann und wo.'
            : p.surprise === 'Überraschung'
              ? 'Wohin es genau geht, bleibt eine Überraschung.'
              : `${p.me ? 'Du siehst' : `${first} sieht`} Tag, Uhrzeit und Ort. Das lässt sich jederzeit ändern.`}
        </p>
      </div>}
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>Vorschläge ansehen</Button>
    </Screen>
  );
}
