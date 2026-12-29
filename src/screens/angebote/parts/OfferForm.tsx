// Gemeinsames Formular für alle Anbieterarten in drei Schritten: 1 Was und für wen, 2 Bild und Themen, 3 Wann, wo und Kosten
import { nachOben } from '../../../lib/scroll';
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../../components/Button';
import { ChipSelect, Segmented, Stepper, Switch, TextInput } from '../../../components/form/Fields';
import { clearDrafts, dependsOn, useForm } from '../../../components/form/useForm';
import { TabBar } from '../../../components/TabBar';
import { toast } from '../../../components/Toast';
import { preise } from '../../../data/angebote/preise';
import { suggestTopics, topicOptions } from '../../../data/angebote/themen';
import { update, type Audience, type Draft, type ProviderKind, type Repeat } from '../../../lib/store';
import { euro, hoursPerWeek, minijobLimit, place, text, time, minWage, teenWage, toNumber, wage, type Rule } from '../../../lib/validate';
import { useNav } from '../../../nav';
import { AudienceFields, audienceRules, audienceValues, withAudience } from './Audience';
import { draftFor, draftKey, fromTomorrow, jobRequirementOptions, minTomorrow, requirementOptions, saveDraft, useKeepDraft } from './offer';
import { PhotoPicker } from './PhotoPicker';
import { ScreenFrame, Spacer } from './ScreenFrame';
import { StepHeader } from './StepHeader';
import s from './OfferForm.module.css';

type Category = NonNullable<Draft['category']>;
const categoryInfo: Record<Category, [label: string, text: string]> = {
  aktivitaet: ['Aktivität', 'Ein Termin zum Mitmachen'],
  job: ['Kleiner Job', 'z. B. Gartenhilfe oder Babysitten'],
  verein: ['Mitmachen im Verein', 'Schnuppertraining, Chorprobe, Gruppe'],
  ehrenamt: ['Ehrenamt', 'Du suchst Helfende, ohne Bezahlung'],
};
/** Was man je Anbieterart einstellen kann; Firmen nur Jobs (ohne Frage). */
const choices: Record<ProviderKind, Category[]> = { privat: ['aktivitaet', 'job'], verein: ['aktivitaet', 'verein', 'ehrenamt'], kommune: ['aktivitaet', 'ehrenamt'], firma: ['job'] };

const repeats: Record<Repeat, string> = { einmal: 'Einmalig', woche: 'Jede Woche', zweiwochen: 'Alle 2 Wochen', monat: 'Einmal im Monat' };
const ageOptions = [18, 16, 15, 13];

const priceRule: Rule = (v) => {
  if (!v.trim()) return 'Bitte gib den Preis ein.';
  const n = toNumber(v);
  if (n === 0) return 'Der Preis muss über 0 liegen. Sonst wähle „Kostenlos“.';
  if (Number.isNaN(n)) return 'Bitte eine Zahl eingeben, z. B. 4,50.';
  return n > 500 ? 'Bitte höchstens 500 €.' : null;
};

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className={s.section}>
    <h2 className={s.heading}>{title}</h2>
    {children}
  </section>
);

const STEPS = ['Was und für wen', 'Bild und Themen', 'Wann, wo und Kosten'];
/** Wer aus der Vorschau zurückkommt, landet beim letzten Schritt. */
let backFromPreview = false;
/** Nach dem Veröffentlichen beginnt das nächste Formular wieder vorn. */
export const startFormFresh = () => { backFromPreview = false; };

type Props = { kind: ProviderKind; header: string; intro?: ReactNode; footnote?: string; phone?: boolean };

const gemerkterSchritt = () => (history.state as { schritt?: number } | null)?.schritt;

export function OfferForm({ kind, header, intro, footnote, phone }: Props) {
  const { go } = useNav();
  const draft = draftFor(kind);
  const firma = kind === 'firma';
  const first = choices[kind][0];
  type V = Record<'category' | 'title' | 'description' | 'audience' | 'ageFrom' | 'ageTo' | 'date' | 'time' | 'end' | 'repeat' | 'hours' | 'wage' | 'workTime' | 'start' | 'place' | 'cost' | 'price', string>;
  const isJob = (v: V) => v.category === 'job';
  const event = (rule: (v: V) => Rule | null) => dependsOn((v: V) => (isJob(v) ? null : rule(v)));
  const job = (rule: Rule) => dependsOn((v: V) => (isJob(v) ? rule : null));
  const kidsAge = (key: 'ageFrom' | 'ageTo') => dependsOn((v: V) => (isJob(v) || v.category === 'ehrenamt' ? null : audienceRules[key].dependsOn(v)));

  const f = useForm<V>(
    {
      category: draft.category && choices[kind].includes(draft.category) ? draft.category : first,
      title: draft.title, description: draft.description, ...audienceValues(draft),
      date: draft.date, time: draft.time, end: draft.end ?? '', repeat: draft.repeat ?? 'einmal',
      hours: draft.hours, wage: draft.wage, workTime: draft.workTime ?? '', start: draft.start ?? '', place: draft.place,
      cost: draft.price ? 'kostet' : 'frei', price: draft.price ?? '',
    },
    {
      title: dependsOn((v) => text(isJob(v) ? 'die Stelle' : 'einen Titel', 3, 60)),
      description: text('eine Beschreibung', 20, 400),
      ageFrom: kidsAge('ageFrom'),
      ageTo: kidsAge('ageTo'),
      // Ein laufendes Angebot darf seinen ersten Termin in der Vergangenheit behalten.
      date: event((v) => (v.repeat !== 'einmal' && draft.id ? (d) => (d ? null : 'Bitte wähle ein Datum.') : fromTomorrow)),
      time: event(() => time),
      end: event((v) => (end) => (!end || end > v.time ? null : 'Das Ende muss nach dem Beginn liegen.')),
      hours: job(hoursPerWeek),
      wage: dependsOn((v) => (isJob(v) ? (minAge < 18 ? teenWage : wage) : null)),
      place,
      price: dependsOn((v) => (isJob(v) || v.category === 'ehrenamt' || v.cost === 'frei' ? null : priceRule)),
    },
    draftKey(draft),
  );
  const v = f.values;
  const category = v.category as Category;
  const jobs = category === 'job', volunteer = category === 'ehrenamt', activity = !jobs && !volunteer;
  const recurring = !jobs && v.repeat !== 'einmal';
  const kids = activity && v.audience !== 'erwachsene';

  const [seats, setSeats] = useState(draft.seats);
  const [req, setReq] = useState(draft.requirements);
  const [photos, setPhotos] = useState(draft.photos);
  const [pic, setPic] = useState(draft.gallery);
  const [ride, setRide] = useState(!!draft.ride);
  const [minAge, setMinAge] = useState(draft.minAge ?? 18);
  // Solange niemand selbst wählt, gilt der Vorschlag zum Titel.
  const [own, setOwn] = useState<string[] | undefined>(draft.interests?.length ? draft.interests : undefined);
  const [checked, setChecked] = useState(false);
  const [step, setStep] = useState(() => gemerkterSchritt() ?? (backFromPreview ? 3 : 1));
  useEffect(() => {
    backFromPreview = false;
    const start = step, hier = location.hash;
    const zurueck = () => {
      if (location.hash !== hier) return;
      setStep(gemerkterSchritt() ?? start);
      nachOben();
    };
    addEventListener('popstate', zurueck);
    return () => removeEventListener('popstate', zurueck);
  }, []);
  const show = (n: number) => {
    // Jeder Schritt ist ein Eintrag im Browser-Verlauf: „Zurück“ geht einen Schritt zurück und verlässt nicht das Formular.
    if (n > step) history.pushState({ ...history.state, schritt: n }, '');
    else if (gemerkterSchritt() === step) return history.back();
    setStep(n);
    nachOben();
  };
  const options = topicOptions(kids);
  const topics = (own ?? suggestTopics(v.title, kids)).filter((t) => (options as readonly string[]).includes(t));
  const topicError = checked && !topics.length ? 'Bitte wähle mindestens ein Thema. So finden dich die richtigen Menschen.' : null;
  const reqOptions = jobs ? jobRequirementOptions : requirementOptions;

  const build = (x: V): Draft => {
    const isEvent = x.category !== 'job';
    const act = isEvent && x.category !== 'ehrenamt';
    const aud = withAudience({ audience: act ? x.audience : 'erwachsene', ageFrom: x.ageFrom, ageTo: x.ageTo });
    return {
      id: draft.id, kind, category: x.category as Category, title: x.title, description: x.description, place: x.place,
      audience: isEvent ? aud.audience : undefined, ages: aud.ages,
      date: isEvent ? x.date : '', time: isEvent ? x.time : '', end: isEvent ? x.end || undefined : undefined, repeat: isEvent ? (x.repeat as Repeat) : undefined,
      price: act && x.cost === 'kostet' ? x.price.trim() : undefined,
      hours: isEvent ? '' : x.hours, wage: isEvent ? '' : x.wage, workTime: isEvent ? undefined : x.workTime, start: isEvent ? undefined : x.start,
      minAge: isEvent ? undefined : minAge, ride: act && ride,
      seats, requirements: req.filter((r) => (isEvent ? requirementOptions : jobRequirementOptions).some((o) => o.label === r)),
      photos, gallery: pic, interests: own && topics,
    };
  };
  const current = build(v);
  useKeepDraft(current);

  const monthly = toNumber(v.hours) * toNumber(v.wage) * 4.33;
  const overLimit = jobs && monthly > minijobLimit();
  const next = () => {
    if (step === 1) return f.submit(() => show(2), ['title', 'description', 'ageFrom', 'ageTo']);
    if (step === 2) {
      setChecked(true);
      if (topics.length) show(3);
      else setTimeout(() => document.getElementById('themen')?.focus(), 0);
      return;
    }
    f.submit((x) => {
      if (overLimit) return;
      backFromPreview = true;
      saveDraft({ ...build(x), interests: topics });
      go('c4-vorschau-und-pruefung');
    });
  };
  const discard = () => {
    update({ offer: null });
    clearDrafts();
    toast(draft.id ? 'Änderungen verworfen.' : 'Entwurf gelöscht.');
    go('13-verein-uebersicht', 'dissolve');
  };
  const chooseTopics = (l: string[]) => {
    if (l.length > 3) return toast('Höchstens 3 Themen. Tippe eines an, um es abzuwählen.');
    setOwn(l);
  };

  return (
    <ScreenFrame gap={16} top={54} phone={phone}>
      <StepHeader back="back" onBack={step > 1 ? () => show(step - 1) : undefined} label={`${header} · Schritt ${step} von 3`} progress={{ current: step, total: 3 }} />
      {step === 1 && intro}
      <h1 className={s.title}>{firma && step === 1 ? 'Stelle und Alter' : jobs && step === 3 ? 'Wann, wo und Lohn' : volunteer && step === 3 ? 'Wann und wo' : STEPS[step - 1]}</h1>

      {step === 1 && (
        <>
      <Section title="Was">
        {!firma && (
          <>
            <p className={s.question} id="was">Was möchtest du anbieten?</p>
            <div className={s.kinds} role="radiogroup" aria-labelledby="was">
              {choices[kind].map((c) => (
                <button key={c} type="button" role="radio" aria-checked={c === category} className={s.kind} onClick={() => f.set('category', c)}>
                  <span className={s.kindName}>{categoryInfo[c][0]}</span>
                  <span className={s.note}>{categoryInfo[c][1]}</span>
                </button>
              ))}
            </div>
          </>
        )}
        <TextInput {...f.field('title')} label={jobs ? (firma ? 'Stelle' : 'Titel') : 'Titel'} maxLength={60} hint={`${v.title.length} / 60 Zeichen`}
          placeholder={jobs ? (firma ? 'z. B. Aushilfe im Verkauf (Minijob)' : 'z. B. Hilfe im Garten') : volunteer ? 'z. B. Besuchsdienst im Seniorenheim' : category === 'verein' ? 'z. B. Schnuppertraining Tischtennis' : kind === 'kommune' ? 'z. B. Infoabend zur Rente' : 'z. B. Bingo-Abend'} />
        <TextInput {...f.field('description')} label={kind === 'verein' || kind === 'kommune' ? 'Beschreibung' : 'Worum geht es?'} rows={3} maxLength={400} counter
          placeholder={jobs ? 'Was ist zu tun? Wann ungefähr?' : volunteer ? 'Wobei sollen Helfende mitmachen?' : 'Was habt ihr vor? Was sollte man mitbringen?'} />
      </Section>

      <Section title="Für wen">
        {activity && <AudienceFields f={f} />}
        {jobs ? (
          <>
            <p className={s.question}>Ab welchem Alter?</p>
            <ChipSelect label="Ab welchem Alter?" options={ageOptions.map((a) => ({ label: `${a} Jahre` }))} value={[`${minAge} Jahre`]} onChange={(l) => setMinAge(parseInt(l[0], 10))} />
            {minAge < 18 && <p className={s.note}>Für Jugendliche gelten kürzere Arbeitszeiten. Unter 15 nur leichte Arbeit, höchstens 2 Stunden am Tag und mit Einverständnis der Eltern.</p>}
          </>
        ) : (
          <div className={s.seats}>
            <p className={s.seatsLabel}>{volunteer ? 'Gesuchte Helfende' : 'Plätze'}</p>
            <Stepper label={volunteer ? 'Gesuchte Helfende' : 'Plätze'} value={seats} onChange={setSeats} min={1} max={kind === 'kommune' ? 200 : kind === 'verein' ? 50 : 30} />
          </div>
        )}
      </Section>

        </>
      )}
      {step === 2 && (
        <>
      <Section title="Bild">
        <PhotoPicker info={{ kind, category, audience: kids ? (v.audience as Audience) : 'erwachsene', minAge: jobs ? minAge : undefined }} title={v.title} photos={photos} onPhotos={setPhotos} picked={pic} onPick={setPic} />
      </Section>

      <Section title="Themen">
        <p className={s.note}>Wähle 1 bis 3, damit dein Angebot den passenden Menschen gezeigt wird.</p>
        <ChipSelect multi id="themen" label="Themen" options={options.map((label) => ({ label }))} value={topics} onChange={chooseTopics} error={topicError} />
      </Section>

        </>
      )}
      {step === 3 && (
        <>
      <Section title="Wann und wo">
        {jobs ? (
          <>
            <TextInput {...f.field('hours')} label="Umfang" inputMode="decimal" placeholder="6" suffix="Std. / Woche" maxLength={5} />
            <TextInput {...f.field('workTime')} label="Arbeitszeit" optional placeholder="z. B. Mo bis Fr, 6 bis 8 Uhr" maxLength={40} />
            <TextInput {...f.field('start')} label="Beginn" optional placeholder="z. B. ab sofort" maxLength={30} />
          </>
        ) : (
          <>
            <p className={s.question}>Wie oft?</p>
            <ChipSelect label="Wie oft?" options={Object.values(repeats).map((label) => ({ label }))} value={[repeats[v.repeat as Repeat]]}
              onChange={(l) => f.set('repeat', (Object.keys(repeats) as Repeat[]).find((k) => repeats[k] === l[0])!)} />
            <div ref={minTomorrow}>
              <TextInput {...f.field('date')} label={recurring ? 'Erster Termin' : 'Datum'} type="date" />
            </div>
            <div className={s.twoCols}>
              <TextInput {...f.field('time')} label="Uhrzeit" type="time" />
              <TextInput {...f.field('end')} label="Bis" type="time" optional />
            </div>
          </>
        )}
        <TextInput {...f.field('place')} label={jobs ? 'Arbeitsort' : kind === 'privat' ? 'Wo?' : 'Ort'} icon="pin-6e6475-20"
          placeholder={kind === 'verein' ? 'z. B. Bürgerhaus Bischmisheim' : kind === 'kommune' ? 'z. B. Rathaus Homburg' : 'z. B. 66424 Homburg'}
          hint={kind === 'privat' ? 'Die genaue Adresse sehen andere erst nach der Zusage.' : undefined} />
      </Section>

      {jobs && (
        <Section title="Bezahlung">
          <TextInput {...f.field('wage')} label="Lohn" inputMode="decimal" placeholder="14,60" suffix="€ / Std." maxLength={6} />
          {minAge < 18 && <p className={s.note}>Unter 18 ohne Ausbildung gilt der Mindestlohn nicht. Ab 18 sind es mindestens {euro(minWage())} pro Stunde.</p>}
          {Number.isFinite(monthly) && monthly > 0 && (
            <p className={overLimit ? s.warn : s.note} role={overLimit ? 'alert' : undefined}>
              {overLimit
                ? `Etwa ${Math.round(monthly).toLocaleString('de-DE')} € im Monat: Das liegt über der Minijob-Grenze von ${minijobLimit()} €. Bitte weniger Stunden oder als Teilzeitstelle anbieten.`
                : `Etwa ${Math.round(monthly).toLocaleString('de-DE')} € im Monat, passt in einen Minijob (bis ${minijobLimit()} €).`}
            </p>
          )}
        </Section>
      )}
      {activity && (
        <Section title="Was kostet es?">
          <Segmented label="Was kostet es?" options={['Kostenlos', 'Kostet etwas']} value={v.cost === 'kostet' ? 'Kostet etwas' : 'Kostenlos'} onChange={(c) => f.set('cost', c === 'Kostenlos' ? 'frei' : 'kostet')} />
          {v.cost === 'kostet' && (
            <>
              <TextInput {...f.field('price')} label="Preis pro Person" inputMode="decimal" placeholder="4,50" suffix="€" maxLength={6} />
              <p className={s.note}>{preise.provision}</p>
            </>
          )}
        </Section>
      )}

      <Section title="Gut zu wissen">
        {activity && (
          <div className={s.ride}>
            <div>
              <p className={s.seatsLabel}>Fahrdienst möglich</p>
              <p className={s.note}>Du kannst Menschen abholen und heimbringen.</p>
            </div>
            <Switch label="Fahrdienst möglich" checked={ride} onChange={setRide} />
          </div>
        )}
        <p className={s.question}>Voraussetzungen <span className={s.note}>(freiwillig)</span></p>
        <ChipSelect multi label="Voraussetzungen" options={reqOptions} value={req} onChange={setReq} />
      </Section>

        </>
      )}

      {step === 3 && footnote && <p className={s.foot}>{footnote}</p>}
      <Spacer />
      <Button kind={phone ? 'lila' : 'primary'} className={s.btn} onClick={next}>{step === 3 ? 'Weiter zur Vorschau' : 'Weiter'}</Button>
      {(draft.id || v.title || v.description) && <button type="button" className={s.discard} onClick={discard}>{draft.id ? 'Änderungen verwerfen' : 'Entwurf löschen'}</button>}
      {phone && <TabBar active="erstellen" provider />}
    </ScreenFrame>
  );
}
