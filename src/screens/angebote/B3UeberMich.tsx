// B3 Über mich
import { Button } from '../../components/Button';
import { Segmented, TextInput } from '../../components/form/Fields';
import { useForm } from '../../components/form/useForm';
import { ueberMich as d, schrittLabels, REGISTRIERUNG_SCHRITTE } from '../../data/angebote/registrierung';
import { update, useStore } from '../../lib/store';
import { inPilotArea } from '../../lib/places';
import { birthYear, name, place } from '../../lib/validate';
import { useState } from 'react';
import { useNav } from '../../nav';
import { getSenior, PILOT_HINT, setSenior } from '../onboarding/flow';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Label } from './parts/Text';
import { lenaDaten } from '../../lib/beispiel';
import s from './B2Handynummer.module.css';

export const routes = { 'b3-ueber-mich': B3UeberMich };

export default function B3UeberMich() {
  const { go } = useNav();
  const state = useStore();
  const { self, user } = state;
  const f = useForm(
    { vorname: self.vorname || user.vorname, geburtsjahr: self.geburtsjahr || (lenaDaten().geburtsjahr ?? ''), ort: self.ort || (lenaDaten().ort ?? ''), km: `${getSenior(state).km} km` },
    { vorname: name, geburtsjahr: birthYear, ort: place },
    'b3',
  );
  // Der Hinweis erscheint erst, wenn der Ort fertig getippt ist.
  const [ortDone, setOrtDone] = useState(true);
  const ort = f.field('ort');
  const next = () => f.submit((v) => {
    update({ self: { ...self, vorname: v.vorname.trim(), geburtsjahr: v.geburtsjahr.trim(), ort: v.ort.trim() } });
    setSenior(state, { km: parseInt(v.km, 10) });
    go('b4-was-traust-du-dir-zu');
  });
  return (
    <ScreenFrame gap={14}>
      <StepHeader back="back" label={schrittLabels[2]} progress={{ current: 2, total: REGISTRIERUNG_SCHRITTE }} />
      <Heading size={30}>{d.title}</Heading>
      <TextInput {...f.field('vorname')} label="Vorname" icon="user-6e6475-20-2" autoComplete="given-name" placeholder="z. B. Sabine" />
      <TextInput {...f.field('geburtsjahr')} label="Geburtsjahr" icon="cal-6e6475-20" inputMode="numeric" maxLength={4} autoComplete="bday-year" placeholder="z. B. 1958" />
      <TextInput
        {...ort}
        label="Wohnort"
        icon="pin-6e6475-20"
        autoComplete="address-level2"
        placeholder="z. B. 66132 Saarbrücken"
        onChange={(x) => { setOrtDone(false); ort.onChange(x); }}
        onBlur={() => { setOrtDone(true); ort.onBlur(); }}
        hint={ortDone && !inPilotArea(f.values.ort) ? PILOT_HINT : undefined}
      />
      <Label>{d.distanceLabel}</Label>
      <Segmented label={d.distanceLabel} options={d.distances} value={f.values.km} onChange={(v) => f.set('km', v)} />
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{d.action}</Button>
    </ScreenFrame>
  );
}
