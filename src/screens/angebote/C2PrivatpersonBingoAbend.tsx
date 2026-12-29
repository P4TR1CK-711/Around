// C2 Privatperson: eigenes Angebot
import { useState } from 'react';
import { Button } from '../../components/Button';
import { ChipSelect, Stepper, TextInput } from '../../components/form/Fields';
import { useForm } from '../../components/form/useForm';
import { privatAngebot as d } from '../../data/angebote/angebot';
import type { Audience } from '../../lib/store';
import { place, text, time } from '../../lib/validate';
import { useNav } from '../../nav';
import { draftFor, draftKey, fromTomorrow, LIMIT_TEXT, limitReached, minTomorrow, orgName, requirementOptions, saveDraft, useKeepDraft } from './parts/offer';
import { AudienceFields, audienceRules, audienceValues, withAudience } from './parts/Audience';
import { PhotoPicker } from './parts/PhotoPicker';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Label, Lead } from './parts/Text';
import s from './C2PrivatpersonBingoAbend.module.css';

export const routes = { 'c2-privatperson-bingo-abend': C2PrivatpersonBingoAbend };

export default function C2PrivatpersonBingoAbend() {
  const draft = draftFor('privat');
  if (!limitReached('privat', draft.id)) return <Formular />;
  return (
    <ScreenFrame gap={12}>
      <StepHeader back="back" label={d.headerLabel} />
      <Heading size={24}>Du hast schon 2 Angebote</Heading>
      <Lead size={15}>{LIMIT_TEXT}</Lead>
      <Spacer />
      <Button kind="primary" className={s.btn} to="13-verein-uebersicht">Zur Übersicht</Button>
    </ScreenFrame>
  );
}

function Formular() {
  const { go } = useNav();
  const draft = draftFor('privat');
  const f = useForm(
    { title: draft.title, description: draft.description, date: draft.date, time: draft.time, place: draft.place, ...audienceValues(draft) },
    { title: text('einen Titel', 3, 60), description: text('eine Beschreibung', 20, 400), date: fromTomorrow, time, place, ...audienceRules },
    draftKey(draft),
  );
  const [seats, setSeats] = useState(draft.seats);
  const [req, setReq] = useState(draft.requirements);
  const [photos, setPhotos] = useState(draft.photos);
  const [pic, setPic] = useState(draft.gallery);
  const current = { ...draft, ...withAudience(f.values), seats, requirements: req, photos, gallery: pic };
  useKeepDraft(current);
  const next = () => f.submit((v) => { saveDraft({ ...current, ...withAudience(v) }); go('c4-vorschau-und-pruefung'); });
  return (
    <ScreenFrame gap={12}>
      <StepHeader back="back" label={d.headerLabel} />
      <Label>{`Angeboten von ${orgName('privat')}`}</Label>
      <TextInput {...f.field('title')} label="Titel" placeholder="z. B. Bingo-Abend bei mir" maxLength={60} hint={`${f.values.title.length} / 60 Zeichen`} />
      <TextInput {...f.field('description')} label="Worum geht es?" rows={3} maxLength={400} counter placeholder="Was habt ihr vor? Was sollte man mitbringen?" />
      <AudienceFields f={f} />
      <PhotoPicker audience={f.values.audience as Audience} kind="privat" title={f.values.title} photos={photos} onPhotos={setPhotos} picked={pic} onPick={setPic} max={3} />
      <div className={s.twoCols} ref={minTomorrow}>
        <TextInput {...f.field('date')} label="Datum" type="date" />
        <TextInput {...f.field('time')} label="Uhrzeit" type="time" />
      </div>
      <TextInput {...f.field('place')} label="Wo?" icon="pin-6e6475-20" placeholder="z. B. 66121 Saarbrücken" hint="Die genaue Adresse sehen Teilnehmende erst nach der Zusage." />
      <div className={s.seats}>
        <p className={s.seatsLabel}>Plätze</p>
        <Stepper label="Plätze" value={seats} onChange={setSeats} min={1} max={30} />
      </div>
      <Label>{d.requirementsLabel}</Label>
      <ChipSelect multi label={d.requirementsLabel} options={requirementOptions} value={req} onChange={setReq} />
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{d.action}</Button>
    </ScreenFrame>
  );
}
