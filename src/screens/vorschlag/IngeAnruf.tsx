// d5 Anruf-Hilfe: die Person anrufen und Vorschläge besprechen
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { PhoneInput } from '../../components/form/Fields';
import { dependsOn, useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { photoOf } from '../../lib/live';
import { addDays, costText, dateOf, offerById, shortDate, today, whenText, type Offer } from '../../lib/offers';
import { statusText } from '../../lib/status';
import { activePerson, currentProposal, displayName, firstName, personById, updatePerson, updateProposal, useStore, type Person, type Proposal } from '../../lib/store';
import { parsePhone, phone as phoneRule } from '../../lib/validate';
import { useNav } from '../../nav';
import { BackBar } from './parts/BackBar';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { cx } from './parts/cx';
import { Deko } from './parts/Deko';
import { NoProposal } from './parts/NoProposal';
import { Note } from './parts/Note';
import { Page, Spacer } from './parts/Page';
import shared from './parts/person.module.css';
import { Photo } from './parts/Photo';
import { swipeFor } from './parts/view';
import s from './IngeAnruf.module.css';

export const routes = { 'd5-lena-ruft-oma-inge-an': IngeAnruf };

/** Heute am Telefon beantwortet, je Vorschlag mit dem Stand davor. Übersteht auch das Neuladen. */
type Answered = Record<string, { day: string; at: string; before: Pick<Proposal, 'status' | 'date' | 'cancelled' | 'callback' | 'reasons' | 'moved'> }>;
const KEY = 'around-anrufe';
const loadAnswered = (): Answered => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Answered;
  } catch {
    return {};
  }
};

export default function IngeAnruf() {
  const state = useStore();
  const current = currentProposal(state);
  const person = (current && personById(current.personId, state)) ?? activePerson(state);
  return person.id ? <Call key={person.id} person={person} /> : <NoProposal />;
}

/** Nummer nachtragen, damit man direkt anrufen kann. */
function AddPhone({ person }: { person: Person }) {
  const f = useForm({ phone: person.phone, cc: person.cc }, { phone: dependsOn((v) => phoneRule(v.cc)) }, `nummer-${person.id}`);
  const save = () =>
    f.submit((v) => {
      updatePerson(person.id, { phone: v.phone.trim(), cc: v.cc });
      toast('Nummer gespeichert.');
    });
  return (
    <>
      <div className={s.phoneField}>
        <PhoneInput {...f.field('phone')} label={`Telefonnummer von ${displayName(person)}`} cc={f.values.cc} onCc={(cc) => f.set('cc', cc)} />
      </div>
      <Button kind="secondary" className={base.stretch} onClick={save}>Nummer speichern</Button>
    </>
  );
}

function Call({ person }: { person: Person }) {
  const { go } = useNav();
  const state = useStore();
  const [answered, setAnswered] = useState(loadAnswered);
  // Gewählter Tag je Vorschlag, ohne Wahl bleibt der bisherige Termin
  const [days, setDays] = useState<Record<string, string>>({});

  const name = displayName(person);
  const first = firstName(person.name);
  const phone = parsePhone(person.phone, person.cc);
  const isAnswered = (p: Proposal) => answered[p.id]?.day === today() && answered[p.id].at === p.at && (p.status === 'zugesagt' || p.status === 'abgesagt');
  const list = state.proposals
    .filter((p) => p.personId === person.id && (p.status === 'anruf' || p.status === 'gesendet' || isAnswered(p)))
    .sort((a, b) => Number(b.id === state.proposalId) - Number(a.id === state.proposalId))
    .flatMap((p) => {
      const offer = offerById(p.offerId, state, person);
      return offer ? [{ p, offer }] : [];
    });
  const keep = (next: Answered) => {
    setAnswered(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };
  const answer = (p: Proposal, offer: Offer, status: 'zugesagt' | 'abgesagt') => {
    const { status: old, date, cancelled, callback, reasons, moved } = p;
    if (!isAnswered(p)) keep({ ...answered, [p.id]: { day: today(), at: p.at, before: { status: old, date, cancelled, callback, reasons, moved } } });
    updateProposal(p.id, status === 'zugesagt'
      ? { status, date: days[p.id] ?? p.date ?? dateOf(offer), moved: moved || (!!days[p.id] && days[p.id] !== (p.date ?? dateOf(offer))), cancelled: undefined, reasons: undefined }
      : { status, cancelled: old === 'zugesagt', reasons: undefined });
  };
  const undo = (p: Proposal) => {
    const { [p.id]: entry, ...rest } = answered;
    // JSON lässt leere Felder weg, deshalb erst leeren
    updateProposal(p.id, { date: undefined, cancelled: undefined, callback: undefined, reasons: undefined, moved: undefined, ...entry.before });
    keep(rest);
  };
  const steps = [
    `Frag zuerst, wie es ${first} geht.`,
    'Lies den Vorschlag vor: was, wann, wo und was es kostet.',
    list.some((x) => dateOf(x.offer)) ? 'Sucht gemeinsam einen Tag aus.' : '',
    list.some((x) => x.p.companion) ? 'Sag, dass du beim ersten Mal mitkommst. Ein Nein ist auch okay.' : `Frag, ob ${first} Lust hat. Ein Nein ist auch okay.`,
  ].filter(Boolean);
  return (
    <Page bg="var(--hintergrund)" gap={12} framed={false}>
      <Deko tone="bunt" size="b" />
      <BackBar label={`${name} anrufen`} shadow="warm" />
      {state.persona === 'inge' && <Note icon={{ name: 'info-b35f00-20', size: 20 }}>Inge hat kein Smartphone. Du siehst deshalb, was Lena beim Anruf vor sich hat.</Note>}
      <Card pad={14} gap={10} shadow="warm">
        <div className={s.row}>
          <Photo src={photoOf(person)} className={s.avatar} />
          <div className={s.rowText}>
            <p className={cx(base.line, s.personName)}>{name}{person.age ? `, ${person.age}` : ''}</p>
            <p className={cx(base.line, s.personSub)}>{phone.ok ? phone.pretty : `Für ${name} ist noch keine Nummer gespeichert.`}</p>
          </div>
        </div>
        {phone.ok ? <a className={shared.call} href={`tel:${phone.e164}`}>Jetzt anrufen</a> : <AddPhone person={person} />}
      </Card>
      <ol className={s.guide}>
        {steps.map((t) => <li key={t}>{t}</li>)}
      </ol>
      {list.map(({ p, offer }) => {
        const base0 = p.date ?? dateOf(offer);
        const picked = days[p.id] ?? base0;
        return (
          <Card key={p.id} pad={12} gap={8} shadow="warm">
            <div className={s.row}>
              <Photo src={offer.photo} className={s.photo} />
              <div className={s.rowText}>
                <p className={cx(base.line, s.activityTitle)}>{offer.title}</p>
                <p className={cx(base.line, s.activitySub)}>{whenText(offer, p.date)} · {offer.place}</p>
                <p className={cx(base.line, s.activitySub)}>{costText(offer)}{offer.ride ? ' · Fahrdienst möglich' : ''}</p>
              </div>
            </div>
            {isAnswered(p) ? (
              <div className={s.options} role="status">
                <p className={cx(base.fill, s.result)}>{statusText(p, person)}</p>
                <button type="button" className={s.chip} onClick={() => undo(p)}>Rückgängig</button>
                {p.status === 'zugesagt' && <button type="button" className={s.chip} onClick={() => answer(p, offer, 'abgesagt')}>Doch absagen</button>}
              </div>
            ) : (
              <>
                {p.status === 'anruf' && <p className={cx(base.line, s.activitySub)}>{statusText(p, person)}</p>}
                {base0 && (
                  <div className={s.options} role="radiogroup" aria-label={`Welcher Tag für ${offer.title}?`}>
                    {[0, 7, 14].map((n) => addDays(base0, n)).map((d) => (
                      <button key={d} type="button" role="radio" aria-checked={d === picked} className={cx(s.chip, d === picked && s.chipOn)} onClick={() => setDays({ ...days, [p.id]: d })}>
                        {shortDate(d)}
                      </button>
                    ))}
                  </div>
                )}
                <div className={s.options}>
                  <button type="button" className={s.chip} onClick={() => answer(p, offer, 'zugesagt')}>
                    <span className={s.chipIcon}><Icon name="check-6e6475-16" /></span>
                    {first} sagt Ja
                  </button>
                  <button type="button" className={s.chip} onClick={() => answer(p, offer, 'abgesagt')}>
                    <span className={s.chipIcon}><Icon name="x-6e6475-16" /></span>
                    Lieber nicht
                  </button>
                </div>
              </>
            )}
          </Card>
        );
      })}
      {list.length === 0 && <p className={cx(base.line, s.help)}>Für {name} ist gerade kein Vorschlag offen. Such erst etwas aus.</p>}
      <Spacer />
      {list.length === 0 && <Button kind="secondary" className={base.stretch} to="05-swipen" onClick={() => swipeFor(person, go)}>Vorschläge für {name} ansehen</Button>}
      <Button kind="primary" className={base.stretch} to="16-deine-naechsten-aktivitaeten">Fertig</Button>
    </Page>
  );
}
