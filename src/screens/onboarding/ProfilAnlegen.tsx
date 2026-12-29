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
import { isEmail, name, phone, place, type Rule } from '../../lib/validate';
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
  const { user } = state;
  const { mode, id, n } = getFlow();
  const invite = mode === 'einladen';
  /** Eigenes Kind: kürzeres Formular, keine Nummer, keine Einladung */
  const kid = mode === 'kind' || !!personById(id, state)?.kids;
  const existing = personById(id, state);
  const edit = mode === 'bearbeiten' && !!existing;
  const me = !!existing?.me;
  const [draft] = useState(newPerson);
  // Neue Personen: Die Beziehung wird nicht vorausgewählt.
  const base = existing ?? { ...draft, relation: kid ? 'Kind' : '' };
  const channels = invite ? ['WhatsApp', 'SMS'] : ['WhatsApp', 'SMS', 'Anruf'];
  const [photo, setPhoto] = useState(getFlow().photo || base.photo);
  type V = { name: string; age: string; ort: string; phone: string; cc: string; relation: string; channel: string };
  const f = useForm<V>(
    { name: base.name, age: base.age === undefined ? '' : String(base.age), ort: base.ort, phone: base.phone || (kid && !isEmail(user.kontakt) ? user.kontakt : ''), cc: base.cc, relation: base.relation, channel: base.channel },
    {
      name,
      ...(me || kid ? {} : { relation: relationRule }),
      // Beim Ändern bleibt leer erlaubt, was schon vorher leer war.
      ...(invite ? { ort: (x: string) => (x.trim() ? place(x) : null) } : { age: dependsOn<V>((v) => (kid ? (/^\d+$/.test(v.age.trim()) && +v.age <= 17 ? () => null : () => 'Bitte gib das Alter an (0 bis 17).') : age(18, 115))), ort: dependsOn<V>((v) => (edit && !existing.ort && !v.ort.trim() ? null : place)) }),
      // Beim Kind ist es die Nummer der Eltern, für Rückfragen des Anbieters
      phone: dependsOn<V>((v) => ((edit && !existing.phone && !v.phone.trim()) ? null : phone(v.cc, !kid && (v.channel !== 'Anruf' || invite)))),
    },
    `person-${n}`,
  );
  const v = f.values;
  const channel = channels.includes(v.channel) ? v.channel : 'WhatsApp';
  const first = firstName(v.name);
  // Eine frei eingetragene Beziehung bleibt wählbar
  const options = existing && !me && !relations.includes(existing.relation) ? [...relations, existing.relation] : relations;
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
      addPerson({ ...draft, ...data, status: 'dabei', kids: true, kinds: ['kinder'], km: 25 });
      update({ category: 'kinder' });
      resetFlow();
      return go('04-was-passt-zu-rolf');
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
      <StepHeader to="back" label={edit ? 'Daten ändern' : invite ? 'Person einladen' : kid ? 'Mein Kind' : 'Profil anlegen'} />
      {invite && <Lead size={16}>Für die Einladung reichen Name und Handynummer.</Lead>}
      {kid && !edit && <Lead size={16}>Der Vorname reicht. Anbieter sehen Name und Alter erst, wenn du dein Kind anmeldest.</Lead>}
      <div className={s.profile}>
        <Photo src={photo || avatar(v.name.trim() || '+', '#fff1e0', '#a35500')} className={s.photo} />
        <div className={s.profileText}>
          <p className={s.name}>{v.name.trim() || (kid ? 'Dein Kind' : 'Neue Person')}</p>
          <button type="button" className={s.changePhoto} onClick={() => pickPhoto((url) => { setPhoto(url); setFlow({ photo: url }); toast('Foto übernommen.'); }, toast)}>
            <span className={s.changeIcon}><Icon name="camera-b35f00-16" /></span>
            <span className={s.changeLabel}>{photo ? 'Foto ändern' : 'Foto hinzufügen'}</span>
          </button>
        </div>
      </div>
      <TextInput {...f.field('name')} label={kid ? 'Vorname' : invite ? 'Name' : 'Vor- und Nachname'} icon="user-6e6475-20" autoComplete="off" placeholder={kid ? 'z. B. Mia' : 'z. B. Maria Becker'} />
      {!me && !kid && (
        <>
          <Label>{`Wer ist ${first || 'die Person'} für dich?`}</Label>
          <ChipSelect id={relation.id} label="Beziehung" options={options.map((label) => ({ label }))} value={[v.relation]} onChange={(x) => f.set('relation', x[0])} error={relation.error} />
        </>
      )}
      {!invite && (
        <>
          <TextInput {...f.field('age')} label="Alter" optional={!kid} icon="cal-6e6475-20" inputMode="numeric" maxLength={3} autoComplete="off" placeholder={kid ? 'z. B. 6' : 'z. B. 72'} />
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
      {kid && (
        <PhoneInput {...f.field('phone')} label="Deine Telefonnummer" cc={v.cc} onCc={(c) => f.set('cc', c)} placeholder="0171 2345678" hint="Damit dich der Anbieter erreicht, wenn etwas ist. Er sieht sie erst nach der Anmeldung." />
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
