// 11 Handy der Person: Du bist dabei (oder: Anruf kommt)
import { Button } from '../../components/Button';
import { toast } from '../../components/Toast';
import { addDays, longDate } from '../../lib/offers';
import { firstName, useStore } from '../../lib/store';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { ConfirmPage } from './parts/ConfirmPage';
import { downloadIcs } from './parts/ics';
import { InfoRow } from './parts/InfoRow';
import { NoProposal } from './parts/NoProposal';
import { Note } from './parts/Note';
import { PhonePill } from './parts/PhonePill';
import { useProposal } from './parts/useProposal';
import { factsFor, isHidden, placeFor } from './parts/view';

export const routes = { '11-rolf-du-bist-dabei': DuBistDabei };

export default function DuBistDabei() {
  const c = useProposal();
  const empfaenger = useStore().role === 'empfaenger';
  if (!c) return <NoProposal />;
  const { p, person, offer, user, date } = c;
  const first = firstName(person.name);
  const done = <Button kind="primary" className={base.stretch} to={empfaenger ? 'r1-fuer-mich' : person.me ? '16-deine-naechsten-aktivitaeten' : '12-lena-rolf-hat-zugesagt'}>Fertig</Button>;
  if (p.status === 'anruf') {
    return (
      <ConfirmPage
        bg="var(--weiss)" gap={18} deko="orange" top={<PhonePill person={person} />} icon={{ name: 'phone-b35f00-26', size: 44, pad: 26 }}
        title={`Alles klar, ${first}! ${user} ruft dich an.`} titleSize={28} text="Ihr sucht euch am Telefon zusammen einen Tag aus." actions={done}
      />
    );
  }
  const calendar = () => {
    if (!date) return;
    downloadIcs({ id: p.id, title: isHidden(person) ? `Überraschung von ${user}` : offer.title, place: placeFor(person, offer), date, time: offer.time, end: offer.end });
    toast('Kalenderdatei heruntergeladen.');
  };
  return (
    <ConfirmPage
      bg="var(--weiss)" gap={18} confetti={-15} deko="orange" top={<PhonePill person={person} />} icon={{ name: 'check-b35f00-48', size: 48, pad: 26 }}
      title={p.moved ? `Danke, ${first}! Dein Wunschtermin ist angefragt.` : `Super, ${first}! Du bist dabei.`} titleSize={30}
      actions={
        <>
          {date && <Button kind="secondary" className={base.stretch} onClick={calendar}>In meinen Kalender eintragen</Button>}
          {done}
        </>
      }
    >
      <Card pad={19} gap={14} shadow="ring">
        {factsFor(c).map((r) => <InfoRow key={r.title} {...r} />)}
      </Card>
      {p.moved && <Note icon={{ name: 'info-b35f00-20', size: 20 }}>Der Anbieter bestätigt den Tag noch.</Note>}
      <Note icon={{ name: 'bell-b35f00-22', size: 22 }} large>
        {[
          date && `Wir erinnern dich am ${longDate(addDays(date, -1))} per Nachricht.`,
          !person.me && `${user} weiß schon Bescheid.`,
          !date && `Den genauen Start ${person.me ? 'klärst du' : 'klärt ihr'} mit ${offer.org}.`,
        ].filter(Boolean).join(' ')}
      </Note>
    </ConfirmPage>
  );
}
