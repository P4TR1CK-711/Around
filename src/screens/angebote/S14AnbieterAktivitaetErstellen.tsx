// 14 Anbieter: Aktivität erstellen (Verein)
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { TabBar } from '../../components/TabBar';
import { ChipSelect, Stepper, TextInput } from '../../components/form/Fields';
import { clearDrafts, useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { aktivitaet as d } from '../../data/angebote/aktivitaet';
import { update, useStore, type Audience } from '../../lib/store';
import { place, text, time } from '../../lib/validate';
import { useNav } from '../../nav';
import { draftFor, draftKey, fromTomorrow, minTomorrow, orgName, requirementOptions, saveDraft, useKeepDraft } from './parts/offer';
import { AudienceFields, audienceRules, audienceValues, withAudience } from './parts/Audience';
import { PhotoPicker } from './parts/PhotoPicker';
import { ScreenFrame } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Label } from './parts/Text';
import s from './S14AnbieterAktivitaetErstellen.module.css';

export const routes = { '14-anbieter-aktivitaet-erstellen': S14AnbieterAktivitaetErstellen };

export default function S14AnbieterAktivitaetErstellen() {
  const { go } = useNav();
  // Vereine und Gemeinden benutzen dasselbe Formular.
  const kind = useStore().provider?.kind === 'kommune' ? 'kommune' : 'verein';
  const kommune = kind === 'kommune';
  const draft = draftFor(kind);
  const f = useForm(
    { title: draft.title, description: draft.description, place: draft.place, date: draft.date, time: draft.time, ...audienceValues(draft) },
    { title: text('einen Titel', 3, 60), description: text('eine Beschreibung', 20, 400), place, date: fromTomorrow, time, ...audienceRules },
    draftKey(draft),
  );
  const [seats, setSeats] = useState(draft.seats);
  const [req, setReq] = useState(draft.requirements);
  const [photo, setPhoto] = useState(draft.photos[0] ?? '');
  const [pic, setPic] = useState(draft.gallery);
  const current = { ...draft, ...withAudience(f.values), seats, requirements: req, photos: photo ? [photo] : [], gallery: pic };
  useKeepDraft(current);
  const discard = () => {
    update({ offer: null });
    clearDrafts();
    toast(draft.id ? 'Änderungen verworfen.' : 'Entwurf gelöscht.');
    go('13-verein-uebersicht', 'dissolve');
  };
  return (
    <ScreenFrame gap={12} top={54} phone>
      <StepHeader back="back" label={d.headerLabel} />
      <Label>{`Angeboten von ${orgName(kind)}`}</Label>
      <AudienceFields f={f} />
      <PhotoPicker audience={f.values.audience as Audience} kind={kind} title={f.values.title} photos={photo ? [photo] : []} onPhotos={(p) => setPhoto(p[0] ?? '')} picked={pic} onPick={setPic} />
      <TextInput {...f.field('title')} label="Titel" placeholder={kommune ? 'z. B. Infoabend zur Rente' : 'z. B. Bingo-Abend'} maxLength={60} hint={`${f.values.title.length} / 60 Zeichen`} />
      <TextInput {...f.field('description')} label={d.descriptionLabel} rows={3} maxLength={400} counter placeholder="Was erwartet die Teilnehmenden? Was sollten sie mitbringen?" />
      <div className={s.fact}>
        <span className={s.factIcon}><Icon name={d.participants.icon} /></span>
        <p className={s.factLabel}>{d.participants.label}</p>
        <Stepper label={d.participants.label} value={seats} onChange={setSeats} min={1} max={kommune ? 200 : 50} />
      </div>
      <TextInput {...f.field('place')} label="Ort" icon="pin-6e6475-20" placeholder={kommune ? 'z. B. Rathaus Homburg' : 'z. B. Bürgerhaus Bischmisheim'} />
      <div className={s.twoCols} ref={minTomorrow}>
        <TextInput {...f.field('date')} label="Datum" type="date" />
        <TextInput {...f.field('time')} label="Uhrzeit" type="time" />
      </div>
      <p className={s.requirementsLabel}>{d.requirementsLabel}</p>
      <ChipSelect multi size="sm" label={d.requirementsLabel} options={requirementOptions} value={req} onChange={setReq} />
      <p className={s.priceNote}>{kommune ? d.priceNoteKommune : d.priceNote}</p>
      <div className={s.actions}>
        <Button kind="lila" onClick={() => f.submit((v) => { saveDraft({ ...current, ...withAudience(v) }); go('c4-vorschau-und-pruefung'); })}>{d.nextLabel}</Button>
        <Button kind="secondary" onClick={discard}>{draft.id ? 'Änderungen verwerfen' : 'Entwurf löschen'}</Button>
      </div>
      <TabBar active="erstellen" provider />
    </ScreenFrame>
  );
}
