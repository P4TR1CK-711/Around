// A6 Profil anlegen, Kurzform „Person einladen“ oder „Daten ändern“
import { useState } from 'react';
import { Button } from '../../components/Button';
import { ChipSelect, PhoneInput, Segmented, TextInput } from '../../components/form/Fields';
import { PhotoField } from '../../components/form/PhotoField';
import { dependsOn, useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { neuePerson } from '../../lib/beispiel';
import { kontakte } from '../../lib/kontakte';
import { inPilotArea } from '../../lib/places';
import { addPerson, firstName, newPerson, personById, update, updatePerson, useStore } from '../../lib/store';
import { isEmail, name, phone, place, type Rule } from '../../lib/validate';
import { useNav } from '../../nav';
import { getFlow, PILOT_HINT, setFlow, setMyPhoto } from './flow';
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
  // Bei Lena ist die nächste Person schon ausgefüllt
  const [vorlage] = useState(() => neuePerson(kid));
  const [draft] = useState(() => ({ ...newPerson(), ...vorlage }));
  // Neue Personen: Die Beziehung wird nicht vorausgewählt.
  const base = existing ?? { ...draft, relation: kid ? 'Kind' : vorlage.relation ?? '' };
  const channels = invite ? ['WhatsApp', 'SMS'] : ['WhatsApp', 'SMS', 'Anruf'];
  // '-' im Ablauf heißt: Foto bewusst entfernt
  const [bild, setPhoto] = useState(() => (getFlow().photo === '-' ? '' : getFlow().photo || base.photo));
  // Beim zweiten Kind steht die Nummer der Eltern schon da
  const geschwister = existing ? undefined : state.people.find((x) => x.kids && !x.demo && x.phone);
  type V = { name: string; age: string; ort: string; phone: string; cc: string; relation: string; channel: string; note: string };
  const f = useForm<V>(
    { name: base.name, age: base.age === undefined ? '' : String(base.age), ort: base.ort, phone: base.phone || (kid ? geschwister?.phone ?? (isEmail(user.kontakt) ? '' : user.kontakt) : ''), cc: base.phone ? base.cc : (kid && geschwister?.cc) || base.cc, relation: base.relation, channel: base.channel, note: base.note ?? '' },
    {
      name,
      ...(me || kid ? {} : { relation: relationRule }),
      // Beim Ändern bleibt leer erlaubt, was schon vorher leer war.
      ...(invite ? { ort: (x: string) => (x.trim() ? place(x) : null) } : { age: dependsOn<V>((v) => (kid ? (/^\d+$/.test(v.age.trim()) && +v.age <= 17 ? () => null : () => 'Bitte gib das Alter an (0 bis 17).') : age(18, 115))), ort: dependsOn<V>((v) => (edit && !existing.ort && !v.ort.trim() ? null : place)) }),
      // Beim Kind ist es die Nummer der Eltern, für Rückfragen des Anbieters
      phone: dependsOn<V>((v) => ((edit && !existing.phone && !v.phone.trim()) ? null : phone(v.cc, !kid && (v.channel !== 'Anruf' || invite)))),
    },
    // Kind und Erwachsene haben eigene Entwürfe, sonst wandert „Kind“ als Beziehung zur Oma.
    `person-${n}${kid ? '-kind' : ''}`,
  );
  const v = f.values;
  // Heißt die Person anders, passen Foto, Interessen und Fähigkeiten der Vorlage nicht mehr.
  const andere = !existing && !!vorlage.name && v.name.trim() !== vorlage.name;
  const photo = andere && bild === vorlage.photo ? '' : bild;
  const neu = andere ? { ...draft, interests: [], abilities: {} } : draft;
  const channel = channels.includes(v.channel) ? v.channel : 'WhatsApp';
  const first = firstName(v.name);
  // Eine frei eingetragene Beziehung bleibt wählbar
  const options = existing && !me && !relations.includes(existing.relation) ? [...relations, existing.relation] : relations;
  // Der Hinweis erscheint erst, wenn der Ort fertig getippt ist.
  const [ortDone, setOrtDone] = useState(true);
  const ort = f.field('ort');
  const relation = f.field('relation');

  // Hat das andere Elternteil das Kind schon angelegt, reicht ein Tipp.
  const schonDa = kid && !existing ? kontakte(state).find((k) => k.kids) : undefined;
  const uebernehmen = () => {
    if (!schonDa) return;
    addPerson({ ...schonDa, id: newPerson().id });
    update({ category: 'kinder' });
    go('05-swipen');
  };

  const save = () => f.submit((x) => {
    const data = {
      name: x.name.trim(), relation: x.relation, phone: x.phone.trim(), cc: x.cc, channel: channel as typeof base.channel, photo,
      ort: x.ort.trim(),
      ...(invite ? {} : { age: x.age.trim() ? +x.age.trim() : undefined }),
      ...(kid ? { note: x.note.trim() } : {}),
    };
    if (edit) {
      updatePerson(existing.id, data);
      if (me) setMyPhoto(photo);
      if (me) update((st) => ({ self: { ...st.self, vorname: data.name, ort: data.ort ?? st.self.ort, phone: data.phone, cc: data.cc } }));
      toast('Daten gespeichert.');
      return go('back');
    }
    if (kid) {
      // Nach „Zurück“ wird dasselbe Kind geändert, kein zweites angelegt.
      if (existing) {
        updatePerson(existing.id, data);
        update({ activeId: existing.id });
      } else {
        setFlow({ id: draft.id });
        addPerson({ ...neu, ...data, status: 'dabei', kids: true, kinds: ['kinder'], km: 25 });
      }
      update({ category: 'kinder' });
      return go('04-was-passt-zu-rolf');
    }
    if (existing) {
      updatePerson(existing.id, data);
      update({ activeId: existing.id });
    } else {
      setFlow({ id: draft.id });
      addPerson({ ...neu, ...data });
    }
    go('a7-einverstaendnis-einholen');
  });

  return (
    <Screen variant="flow" gap={12}>
      <StepHeader to="back" label={edit ? 'Daten ändern' : invite ? 'Person einladen' : kid ? 'Mein Kind' : 'Profil anlegen'} />
      {invite && <Lead size={16}>Für die Einladung reichen Name und Handynummer.</Lead>}
      {kid && !edit && <Lead size={16}>Der Vorname reicht. Anbieter sehen Name und Alter erst, wenn du dein Kind anmeldest.</Lead>}
      {schonDa && (
        <button type="button" className={s.schonDa} onClick={uebernehmen}>
          <span className={s.schonDaFoto} style={{ backgroundImage: `url("${schonDa.photo}")` }} />
          <span className={s.schonDaText}><b>{`${schonDa.name}, ${schonDa.age} ist schon bei AROUND`}</b>Beispiel: vom anderen Elternteil angelegt</span>
          <span className={s.schonDaKnopf}>Übernehmen</span>
        </button>
      )}
      <PhotoField photo={photo} name={v.name} onChange={(url) => { setPhoto(url); setFlow({ photo: url || '-' }); }}>
        <p className={s.name}>{v.name.trim() || (kid ? 'Dein Kind' : 'Neue Person')}</p>
        <p className={s.photoHint}>{kid ? 'Ein Foto ist freiwillig. Nur du siehst es.' : 'Ein Foto ist freiwillig.'}</p>
      </PhotoField>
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
      {kid && <TextInput {...f.field('note')} label="Gut zu wissen" optional rows={2} maxLength={200} placeholder="z. B. Allergien, Brille, kann schon schwimmen" hint="Der Anbieter sieht das erst nach der Anmeldung." />}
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
