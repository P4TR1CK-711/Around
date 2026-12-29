// C3 Unternehmen: Minijob
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { ChipSelect, TextInput } from '../../components/form/Fields';
import { useForm } from '../../components/form/useForm';
import { unternehmenAngebot as d } from '../../data/angebote/angebot';
import { euro, hoursPerWeek, minijobLimit, place, text, toNumber, wage } from '../../lib/validate';
import { getState } from '../../lib/store';
import { useNav } from '../../nav';
import { draftFor, draftKey, jobRequirementOptions, orgName, saveDraft, useKeepDraft } from './parts/offer';
import { PhotoPicker } from './parts/PhotoPicker';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Label } from './parts/Text';
import s from './C3UnternehmenMinijob.module.css';

export const routes = { 'c3-unternehmen-minijob': C3UnternehmenMinijob };

export default function C3UnternehmenMinijob() {
  const { go } = useNav();
  const draft = draftFor('firma');
  const { provider } = getState();
  const firm = provider?.kind === 'firma' ? provider : null;
  const f = useForm(
    { title: draft.title, description: draft.description, hours: draft.hours, wage: draft.wage, workTime: draft.workTime ?? '', start: draft.start ?? '', place: draft.place },
    { title: text('die Stelle', 3, 60), description: text('eine Beschreibung', 20, 400), hours: hoursPerWeek, wage, place },
    draftKey(draft),
  );
  const [req, setReq] = useState(draft.requirements);
  const [photos, setPhotos] = useState(draft.photos);
  const [pic, setPic] = useState(draft.gallery);
  const current = { ...draft, ...f.values, requirements: req, photos, gallery: pic };
  useKeepDraft(current);
  const h = toNumber(f.values.hours), w = toNumber(f.values.wage);
  const monthly = h * w * 4.33;
  const overLimit = monthly > minijobLimit();
  return (
    <ScreenFrame gap={12}>
      <StepHeader back="back" label={d.headerLabel} />
      <div className={s.company}>
        <div className={s.logo}>
          <span className={s.logoIcon}><Icon name={d.company.icon} /></span>
        </div>
        <div className={s.companyTexts}>
          <p className={s.strong}>{firm ? `${firm.name}, ${firm.ort}` : orgName('firma')}</p>
          <div className={s.badge}>
            <span className={s.badgeIcon}><Icon name={d.company.badgeIcon} /></span>
            <p className={s.badgeText}>{!firm ? 'Noch nicht angemeldet' : firm.verified ? 'Geprüfter Anbieter' : 'Prüfung läuft'}</p>
          </div>
        </div>
      </div>
      <TextInput {...f.field('title')} label="Stelle" placeholder="z. B. Aushilfe im Verkauf (Minijob)" maxLength={60} hint={`${f.values.title.length} / 60 Zeichen`} />
      <TextInput {...f.field('description')} label="Worum geht es?" rows={3} maxLength={400} counter placeholder="Aufgaben, Arbeitszeiten, Team" />
      <div className={s.facts}>
        <TextInput {...f.field('hours')} label="Umfang" inputMode="decimal" placeholder="6" suffix="Std. / Woche" maxLength={5} />
        <TextInput {...f.field('wage')} label="Lohn" inputMode="decimal" placeholder="14,60" suffix="€ / Std." maxLength={6} />
      </div>
      {Number.isFinite(monthly) && monthly > 0 && (
        <p className={overLimit ? s.warn : s.calc} role={overLimit ? 'alert' : undefined}>
          {overLimit
            ? `Etwa ${euro(monthly)} im Monat: Das liegt über der Minijob-Grenze von ${minijobLimit()} €. Bitte weniger Stunden oder als Teilzeitstelle anbieten.`
            : `Etwa ${euro(monthly)} im Monat, passt in einen Minijob (bis ${minijobLimit()} €).`}
        </p>
      )}
      <TextInput {...f.field('workTime')} label="Arbeitszeit" optional placeholder="z. B. Mo bis Fr, 6 bis 8 Uhr" maxLength={40} />
      <TextInput {...f.field('start')} label="Beginn" optional placeholder="z. B. ab sofort" maxLength={30} />
      <TextInput {...f.field('place')} label="Arbeitsort" icon="pin-6e6475-20" placeholder="z. B. 66424 Homburg-Mitte" />
      <PhotoPicker kind="firma" title={f.values.title} photos={photos} onPhotos={setPhotos} picked={pic} onPick={setPic} />
      <Label>{d.requirementsLabel}</Label>
      <ChipSelect multi label={d.requirementsLabel} options={jobRequirementOptions} value={req} onChange={setReq} />
      <div className={s.priceNote}>
        <span className={s.priceIcon}><Icon name={d.priceIcon} /></span>
        <p className={s.priceText}>{d.price}</p>
      </div>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={() => f.submit((v) => { if (!overLimit) { saveDraft({ ...current, ...v }); go('c4-vorschau-und-pruefung'); } })}>{d.action}</Button>
    </ScreenFrame>
  );
}
