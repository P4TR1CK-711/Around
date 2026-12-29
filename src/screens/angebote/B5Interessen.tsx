// B5 Interessen: hier entsteht die eigene Person
import { useState } from 'react';
import { Button } from '../../components/Button';
import { ChipSelect } from '../../components/form/Fields';
import { interessen as d, schrittLabels, REGISTRIERUNG_SCHRITTE } from '../../data/angebote/registrierung';
import { INTERESTS } from '../../data/offers/types';
import { categories } from '../../lib/offers';
import { addPerson, newPerson, personById, setDemo, update, updatePerson, useStore, type Person } from '../../lib/store';
import { parsePhone } from '../../lib/validate';
import { useNav } from '../../nav';
import { clearSenior, getSenior, setSenior, type Senior } from '../onboarding/flow';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Label, Lead } from './parts/Text';
import s from './B2Handynummer.module.css';

export const routes = { 'b5-interessen': B5Interessen };

/** Die eigene Person anlegen oder aktualisieren und als angemeldet merken. */
function saveMe(senior: Senior, state: ReturnType<typeof useStore>) {
  const { self, user } = state;
  const old = personById('ich');
  const name = self.vorname || old?.name || 'Ich';
  const me: Person = {
    ...(old ?? newPerson()),
    ...senior,
    id: 'ich',
    me: true,
    relation: 'Ich',
    name,
    age: self.geburtsjahr ? new Date().getFullYear() - +self.geburtsjahr : old?.age,
    ort: self.ort,
    phone: self.phone,
    cc: self.cc,
    status: 'dabei',
  };
  if (old) updatePerson('ich', me);
  else addPerson(me);
  const p = parsePhone(self.phone, self.cc);
  // Die E-Mail des Kontos bleibt; die Handynummer steht in `self` und bei der Person.
  const kontakt = user.kontakt || (p.ok ? p.e164 : '');
  update({
    activeId: 'ich',
    loggedIn: true,
    loggedOut: false,
    role: 'selbst',
    category: senior.kinds[0],
    // Ein Foto gehört nur zum selben Konto
    user: { vorname: self.vorname || user.vorname, kontakt, photo: user.photo },
  });
  // Ein eigenes Konto startet ohne Beispielpersonen.
  setDemo(false);
}

export default function B5Interessen() {
  const { go } = useNav();
  const state = useStore();
  const kinds = categories.filter((c) => c.id !== 'kinder');
  const [sel, setSel] = useState(() => getSenior(state));
  const [tried, setTried] = useState(false);
  const interests = sel.interests.filter((i) => (INTERESTS as readonly string[]).includes(i));
  const save = (patch: Partial<Senior>) => {
    setSel({ ...sel, ...patch });
    setSenior(state, patch);
  };
  const next = () => {
    setTried(true);
    if (!interests.length) return document.getElementById('interessen')?.focus();
    if (!sel.kinds.length) return document.getElementById('arten')?.focus();
    saveMe({ ...sel, interests }, state);
    clearSenior();
    go('b6-vertrauensperson');
  };
  return (
    <ScreenFrame gap={14}>
      <StepHeader back="back" label={schrittLabels[4]} progress={{ current: 4, total: REGISTRIERUNG_SCHRITTE }} />
      <Heading size={28}>{d.title}</Heading>
      <Lead size={17}>{`${d.lead} (${interests.length} gewählt)`}</Lead>
      <ChipSelect id="interessen" multi label="Interessen" options={INTERESTS.map((label) => ({ label }))} value={interests} onChange={(v) => save({ interests: v })} error={tried && !interests.length ? 'Bitte wähle mindestens ein Interesse.' : null} />
      <Label>{d.kindsLabel}</Label>
      <ChipSelect
        id="arten"
        multi
        label={d.kindsLabel}
        options={kinds.map((c) => ({ label: c.label }))}
        value={kinds.filter((c) => sel.kinds.includes(c.id)).map((c) => c.label)}
        onChange={(labels) => save({ kinds: kinds.filter((c) => labels.includes(c.label)).map((c) => c.id) })}
        error={tried && !sel.kinds.length ? 'Bitte wähle mindestens eine Art.' : null}
      />
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{d.action}</Button>
    </ScreenFrame>
  );
}
