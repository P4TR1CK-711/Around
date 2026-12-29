// A6 Profil anlegen, Kurzform „Person einladen“ oder „Daten ändern“
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { ChipSelect, PhoneInput, Segmented, TextInput, pickPhoto } from '../../components/form/Fields';
import { dependsOn, useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { avatar } from '../../lib/live';
import { inPilotArea } from '../../lib/places';
import { addPerson, firstName, newPerson, personById, update, updatePerson, useStore } from '../../lib/store';
import { name, phone, place, type Rule } from '../../lib/validate';
import { useNav } from '../../nav';
import { getFlow, PILOT_HINT, resetFlow, setFlow } from './flow';
import { Photo } from './parts/Photo';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Label, Lead } from './parts/Text';
import s from './ProfilAnlegen.module.css';

export const routes = { 'a6-profil-anlegen': ProfilAnlegen };

const relations = ['Papa', 'Mama', 'Oma', 'Opa', 'Schwiegermutter', 'Schwiegervater', 'Tante', 'Onkel', 'Nachbar:in', 'Freund:in', 'Andere'];

const age = (min: number, max: number): Rule => (v) => {
  const t = v.trim();
  if (!t) return null;
  return /^\d+$/.test(t) && +t >= min && +t <= max ? null : `Bitte gib ein Alter zwischen ${min} und ${max} ein, oder lass das Feld leer.`;
};
const relationRule: Rule = (v) => (v ? null : 'Bitte wähle, wer die Person für dich ist.');

export default function ProfilAnlegen() {
  const { go } = useNav();
  const state = useStore();
  const { mode, id, n } = getFlow();
  const invite = mode === 'einladen';
  const existing = personById(id, state);
  const edit = mode === 'bearbeiten' && !!existing;
  const me = !!existing?.me;
  const [draft] = useState(newPerson);
  // Neue Personen: Die Beziehung wird nicht vorausgewählt.
  const base = existing ?? { ...draft, relation: '' };
  const channels = invite ? ['WhatsApp', 'SMS'] : ['WhatsApp', 'SMS', 'Anruf'];
  const [photo, setPhoto] = useState(getFlow().photo || base.photo);
  type V = { name: string; age: string; ort: string; phone: string; cc: string; relation: string; channel: string };
  const f = useForm<V>(
    { name: base.name, age: base.age ? String(base.age) : '', ort: base.ort, phone: base.phone, cc: base.cc, relation: base.relation, channel: base.channel },
    {
      name,
      ...(me ? {} : { relation: relationRule }),
      // Beim Ändern bleibt leer erlaubt, was schon vorher leer war.
      ...(invite ? { ort: (x: string) => (x.trim() ? place(x) : null) } : { age: dependsOn<V>((v) => (v.relation === 'Kind' ? (v.age.trim() ? age(3, 17) : () => 'Bitte gib das Alter an (3 bis 17).') : age(18, 115))), ort: dependsOn<V>((v) => (edit && !existing.ort && !v.ort.trim() ? null : place)) }),
      // Kinder bekommen keine Nachrichten, also auch keine Nummer
      phone: dependsOn<V>((v) => (v.relation === 'Kind' || (edit && !existing.phone && !v.phone.trim()) ? null : phone(v.cc, v.channel !== 'Anruf' || invite))),
    },
    `person-${n}`,
  );
  const v = f.values;
  const channel = channels.includes(v.channel) ? v.channel : 'WhatsApp';
  const first = firstName(v.name);
  const kid = v.relation === 'Kind';
  // „Kind“ nur beim Neuanlegen mit Alter, ein angelegtes Kind bleibt eines
  const options = existing?.kids ? ['Kind'] : !existing && !invite ? [...relations, 'Kind'] : existing && !me && !relations.includes(existing.relation) ? [...relations, existing.relation] : relations;
  // Der Hinweis erscheint erst, wenn der Ort fertig getippt ist.
  const [ortDone, setOrtDone] = useState(true);
  const ort = f.field('ort');
  const relation = f.field('relation');

  const save = () => f.submit((x) => {
    const data = {
      name: x.name.trim(), relation: x.relation, phone: x.phone.trim(), cc: x.cc, channel: channel as typeof base.channel, photo,
      ort: x.ort.trim(),
      ...(invite ? {} : { age: x.age.trim() ? +x.age.trim() : undefined }),
    };
    if (edit) {
      updatePerson(existing.id, data);
      if (me) update((st) => ({ self: { ...st.self, vorname: data.name, ort: data.ort ?? st.self.ort, phone: data.phone, cc: data.cc } }));
      toast('Daten gespeichert.');
      return go('back');
    }
    if (kid) {
      addPerson({ ...draft, ...data, phone: '', status: 'dabei', kids: true, kinds: ['kinder'], interests: ['Kinder'] });
      update({ category: 'kinder' });
      resetFlow();
      toast(`${firstName(data.name)} ist angelegt.`);
      return go('05-swipen');
    }
    if (existing) {
      updatePerson(existing.id, data);
      update({ activeId: existing.id });
    } else {
      setFlow({ id: draft.id });
      addPerson({ ...draft, ...data });
    }
    go('a7-einverstaendnis-einholen');
  });

  return (
    <Screen variant="flow" gap={12}>
      <StepHeader to="back" label={edit ? 'Daten ändern' : invite ? 'Person einladen' : 'Profil anlegen'} />
      {invite && <Lead size={16}>Für die Einladung reichen Name und Handynummer.</Lead>}
      <div className={s.profile}>
        <Photo src={photo || avatar(v.name.trim() || '+', '#fff1e0', '#a35500')} className={s.photo} />
        <div className={s.profileText}>
          <p className={s.name}>{v.name.trim() || 'Neue Person'}</p>
          <button type="button" className={s.changePhoto} onClick={() => pickPhoto((url) => { setPhoto(url); setFlow({ photo: url }); toast('Foto übernommen.'); }, toast)}>
            <span className={s.changeIcon}><Icon name="camera-b35f00-16" /></span>
            <span className={s.changeLabel}>{photo ? 'Foto ändern' : 'Foto hinzufügen'}</span>
          </button>
        </div>
      </div>
      <TextInput {...f.field('name')} label={invite ? 'Name' : 'Vor- und Nachname'} icon="user-6e6475-20" autoComplete="off" placeholder="z. B. Maria Becker" />
      {!me && (
        <>
          <Label>{`Wer ist ${first || 'die Person'} für dich?`}</Label>
          <ChipSelect id={relation.id} label="Beziehung" options={options.map((label) => ({ label }))} value={[v.relation]} onChange={(x) => f.set('relation', x[0])} error={relation.error} />
        </>
      )}
      {!invite && (
        <>
          <TextInput {...f.field('age')} label="Alter" optional={!kid} icon="cal-6e6475-20" inputMode="numeric" maxLength={3} autoComplete="off" placeholder="z. B. 72" />
          <TextInput
            {...ort}
            label="Wohnort"
            icon="pin-6e6475-20"
            autoComplete="off"
            placeholder="z. B. 66424 Homburg"
            onChange={(x) => { setOrtDone(false); ort.onChange(x); }}
            onBlur={() => { setOrtDone(true); ort.onBlur(); }}
            hint={ortDone && !inPilotArea(v.ort) ? PILOT_HINT : undefined}
          />
        </>
      )}
      {invite && (
        <TextInput
          {...ort}
          label="Wohnort"
          optional
          icon="pin-6e6475-20"
          autoComplete="off"
          placeholder="z. B. 66424 Homburg"
          onChange={(x) => { setOrtDone(false); ort.onChange(x); }}
          onBlur={() => { setOrtDone(true); ort.onBlur(); }}
          hint={ortDone && v.ort.trim() && !inPilotArea(v.ort) ? PILOT_HINT : 'Für die Entfernung zu Angeboten'}
        />
      )}
      {!kid && (
        <>
      <Label>{`Wie erreicht AROUND ${me ? 'dich' : first || 'die Person'} am besten?`}</Label>
      <Segmented label="Kontaktweg" options={channels} value={channel} onChange={(x) => f.set('channel', x)} />
      {channel === 'Anruf' && <Lead size={16}>Dann schicken wir nichts aufs Handy. Du rufst an und trägst die Antwort ein.</Lead>}
      <PhoneInput
        {...f.field('phone')}
        label={channel === 'Anruf' ? 'Telefonnummer' : 'Handynummer'}
        cc={v.cc}
        onCc={(c) => f.set('cc', c)}
        placeholder={channel === 'Anruf' ? '06841 123456' : '0171 2345678'}
        hint={channel === 'Anruf' ? 'Festnetz oder Handy' : `Für ${channel} brauchen wir eine Handynummer.`}
      />
        </>
      )}
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={save}>{edit ? 'Speichern' : 'Weiter'}</Button>
    </Screen>
  );
}
