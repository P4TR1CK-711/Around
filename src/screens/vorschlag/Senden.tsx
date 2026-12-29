// 07 Vorschlag senden
import { Button } from '../../components/Button';
import { ChipSelect, Switch, TextInput } from '../../components/form/Fields';
import { useForm } from '../../components/form/useForm';
import { costText, dateOf, offerById, whenText, type Offer } from '../../lib/offers';
import { activePerson, addProposal, displayName, personById, update, useStore, type Channel, type Person } from '../../lib/store';
import { text } from '../../lib/validate';
import { useNav } from '../../nav';
import { BackBar } from './parts/BackBar';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { cx } from './parts/cx';
import { Deko } from './parts/Deko';
import { NoProposal } from './parts/NoProposal';
import { Note } from './parts/Note';
import { Page, Spacer } from './parts/Page';
import { Photo } from './parts/Photo';
import { defaultMessage, town } from './parts/view';
import s from './Senden.module.css';

export const routes = { '07-vorschlag-senden': Senden };

const CALL = 'Ich rufe an';
const channels = [
  { label: 'WhatsApp', icon: 'msg-6e6475-16' },
  { label: 'SMS', icon: 'msg-6e6475-16' },
  { label: CALL, icon: 'phone-6e6475-16' },
];

export default function Senden() {
  const state = useStore();
  // Für wen der Vorschlag begonnen wurde, auch wenn inzwischen die Person gewechselt wurde
  const person = personById(state.offerPersonId, state) ?? activePerson(state);
  const offer = offerById(state.offerId, state, person);
  if (!person.id || person.me || !offer) return <NoProposal />;
  return <Form key={`${person.id}-${offer.id}`} person={person} offer={offer} />;
}

function hintFor(person: Person, offer: Offer, channel: string) {
  const name = displayName(person);
  if (channel === CALL) return `Lies am Telefon vor, was du ${name} erzählen möchtest.`;
  if (person.surprise === 'Alles zeigen') return `${name} sieht alles: was, wann und wo.`;
  const what = offer.inDays === undefined ? 'den Zeitrahmen' : 'Tag, Uhrzeit';
  const where = person.surprise === 'Überraschung' ? `die Gegend (${town(offer.place)})` : 'Ort';
  return `Überraschung: ${name} sieht ${what} und ${where}, aber nicht, was genau passiert.`;
}

function Form({ person, offer }: { person: Person; offer: Offer }) {
  const { go } = useNav();
  const state = useStore();
  const name = displayName(person);
  /** Ohne Smartphone geht nur der Anruf */
  const callOnly = person.channel === 'Anruf';
  // Gibt es den Vorschlag schon (z. B. nach „Zurück“), wird er nicht doppelt verschickt
  const existing = state.proposals.find((x) => x.personId === person.id && x.offerId === offer.id && x.status !== 'abgesagt');
  const companionDefault = offer.category !== 'job';
  const f = useForm(
    { message: defaultMessage(person, offer, companionDefault), channel: callOnly ? CALL : person.channel, companion: companionDefault ? 'ja' : 'nein' },
    { message: text('eine kurze Nachricht', 2, 300) },
    `senden-${person.id}-${offer.id}`,
  );
  const channel = callOnly ? CALL : f.values.channel;
  const call = channel === CALL;
  const companion = f.values.companion === 'ja';
  const toggle = (on: boolean) => {
    // Vorschlagstext mitändern, solange er unverändert ist
    if (f.values.message === defaultMessage(person, offer, companion)) f.set('message', defaultMessage(person, offer, on));
    f.set('companion', on ? 'ja' : 'nein');
  };
  const declined = person.status === 'abgelehnt';
  /** Noch nie gefragt: Ohne Einverständnis geht kein Vorschlag raus. */
  const unasked = person.status === 'entwurf';
  const invitation = () => {
    update({ activeId: person.id });
    go(unasked ? 'a7-einverstaendnis-einholen' : 'a7b-einladung-gesendet');
  };
  const toStatus = () => {
    update({ proposalId: existing!.id });
    go(existing!.status === 'gesendet' ? '08-vorschlag-gesendet' : existing!.status === 'anruf' && !existing!.callback ? 'd5-lena-ruft-oma-inge-an' : '12-lena-rolf-hat-zugesagt');
  };
  const send = () =>
    f.submit((v) => {
      const channel = (callOnly || v.channel === CALL ? 'Anruf' : v.channel) as Channel;
      addProposal({ personId: person.id, offerId: offer.id, channel, message: v.message.trim(), companion: v.companion === 'ja', date: dateOf(offer), ...(channel === 'Anruf' ? { status: 'anruf', callback: false } : { status: 'gesendet' }) });
      go(channel === 'Anruf' ? 'd5-lena-ruft-oma-inge-an' : '08-vorschlag-gesendet');
    });
  return (
    <Page bg="var(--hintergrund)" gap={14}>
      <Deko tone="bunt" />
      <BackBar label="Vorschlag senden" />
      <p className={cx(base.line, s.title)}>So erfährt {name} davon</p>
      <Card pad={12} shadow="cool">
        <div className={s.summary}>
          <Photo src={offer.photo} className={s.thumb} />
          <div className={s.toggleText}>
            <p className={cx(base.line, s.toggleTitle)}>{offer.title}</p>
            <p className={cx(base.line, s.toggleSub)}>{whenText(offer)}</p>
            <p className={cx(base.line, s.toggleSub)}>{costText(offer)}</p>
            {offer.ride && <p className={cx(base.line, s.toggleSub)}>Fahrdienst möglich</p>}
          </div>
        </div>
      </Card>
      {existing && <Note icon={{ name: 'info-b35f00-20', size: 20 }}>Schon vorgeschlagen.</Note>}
      {person.status === 'eingeladen' && (
        <Note icon={{ name: 'info-b35f00-20', size: 20 }}>{name} hat die Einladung noch nicht beantwortet. Der Vorschlag wird angezeigt, sobald die Zusage da ist.</Note>
      )}
      {unasked && (
        <Note icon={{ name: 'info-b35f00-20', size: 20 }}>{name} wurde noch nicht gefragt. Hol dir zuerst kurz das Einverständnis, dann kannst du Vorschläge senden.</Note>
      )}
      {declined && (
        <Note icon={{ name: 'info-b35f00-20', size: 20 }}>{name} hat die Einladung abgelehnt. Deshalb kannst du gerade keinen Vorschlag senden.</Note>
      )}
      <Card pad={16} gap={10} shadow="cool">
        <p className={cx(base.line, s.label)}>Wie soll {name} es bekommen?</p>
        <ChipSelect label={`Wie soll ${name} es bekommen?`} options={callOnly ? channels.filter((c) => c.label === CALL) : channels} value={[channel]} onChange={(v) => f.set('channel', v[0])} />
        {callOnly && <p className={cx(base.line, s.toggleSub)}>{name} ist nur per Anruf erreichbar. Das kannst du unter Kontakte ändern.</p>}
      </Card>
      <Card pad={16} gap={10} shadow="cool">
        <TextInput {...f.field('message')} label={call ? 'Notiz für dein Telefonat' : 'Deine Nachricht'} rows={3} maxLength={300} counter />
      </Card>
      <Card pad={16} shadow="cool">
        <div className={s.toggleRow}>
          <div className={s.toggleText}>
            <p className={cx(base.line, s.toggleTitle)}>Ich komme beim ersten Mal mit</p>
            <p className={cx(base.line, s.toggleSub)}>So weiß {name}: Ich gehe nicht allein hin.</p>
          </div>
          <Switch label="Ich komme beim ersten Mal mit" checked={companion} onChange={toggle} />
        </div>
      </Card>
      <Note icon={{ name: 'info-b35f00-20', size: 20 }}>{hintFor(person, offer, channel)}</Note>
      <Spacer />
      {existing ? (
        <Button kind="primary" className={base.stretch} onClick={toStatus}>Zum Vorschlag</Button>
      ) : declined || unasked ? (
        <Button kind="primary" className={base.stretch} onClick={invitation}>{unasked ? 'Zuerst Einverständnis holen' : 'Zur Einladung'}</Button>
      ) : (
        <Button kind="primary" className={base.stretch} onClick={send}>{call ? 'Notieren und anrufen' : 'Vorschlag senden'}</Button>
      )}
    </Page>
  );
}
