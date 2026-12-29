// 12 Ansicht des Benutzers: Antwort der Person
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Tap } from '../../components/Tap';
import type { InfoRowData } from '../../data/vorschlag/types';
import { addDays, longDate } from '../../lib/offers';
import { statusText } from '../../lib/status';
import { displayName } from '../../lib/store';
import { parsePhone } from '../../lib/validate';
import { useNav } from '../../nav';
import { kidsNote } from '../swipen/accept';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { ConfirmPage } from './parts/ConfirmPage';
import { cx } from './parts/cx';
import { InfoRow } from './parts/InfoRow';
import { NoProposal } from './parts/NoProposal';
import { notForMe } from './parts/notForMe';
import shared from './parts/person.module.css';
import { useProposal } from './parts/useProposal';
import { swipeFor } from './parts/view';
import s from './HatZugesagt.module.css';

export const routes = { '12-lena-rolf-hat-zugesagt': notForMe(HatZugesagt) };

export default function HatZugesagt() {
  const { go } = useNav();
  const c = useProposal();
  if (!c) return <NoProposal />;
  const { p, person, offer, when, date } = c;
  const name = displayName(person);
  const yes = p.status === 'zugesagt' || p.status === 'vorbei';
  const call = p.status === 'anruf';
  const no = p.status === 'abgesagt';
  const own = call && !p.callback;
  const phone = parsePhone(person.phone, person.cc);

  const title =
    p.status === 'vorbei' ? `${name} war dabei!`
    : yes ? `${statusText(p, person)}${p.moved ? '.' : '!'}`
    : no ? (p.cancelled ? `${name} hat abgesagt` : statusText(p, person))
    : statusText(p, person);
  const text =
    no ? `Das ist völlig in Ordnung. ${p.cancelled ? `Die Zusage für ${offer.title} ist zurückgenommen.` : `${offer.title} passt gerade nicht.`}`
    : call ? `Es geht um ${offer.title}.`
    : `${offer.title}: ${when}.${yes && p.companion ? ' Du hast angeboten, mitzukommen.' : ''}${p.status === 'zugesagt' && person.kids ? ` ${kidsNote(person)}` : ''}`;

  const row = (icon: string, t: string, sub?: string): InfoRowData => ({ tone: 'soft', icon, title: t, sub });
  const rows: InfoRowData[] = [];
  if (p.status === 'zugesagt') {
    if (date) rows.push(row('check-b35f00-16', `Erinnerung an ${name}`, `geplant für ${longDate(addDays(date, -1))}`));
    else if (p.reasons?.length) rows.push(row('check-b35f00-16', 'Gewünschter Start', p.reasons[0]));
    rows.push(row('users-b35f00-16', p.moved ? 'Der Anbieter bestätigt den Tag noch' : 'Der Anbieter weiß Bescheid', offer.org));
    rows.push(row('users-b35f00-16', `Danach fragen wir ${name}, wie es war`, 'Damit die nächsten Vorschläge noch besser passen'));
  }
  if (no) rows.push(row('info-b35f00-16', 'Grund', p.reasons?.length ? p.reasons.join(', ') : 'Kein Grund angegeben'));

  const notification = (
    <div className={s.notification}>
      <div className={s.bell}>
        <span className={s.bellIcon}><Icon name="bell-white-18" /></span>
      </div>
      <div className={s.notificationText}>
        <p className={cx(base.line, s.source)}>AROUND · ZURÜCK BEI DIR</p>
        <p className={cx(base.line, s.notificationTitle)}>{title}</p>
      </div>
    </div>
  );
  return (
    <ConfirmPage
      bg="var(--hintergrund)" gap={16} confetti={yes ? 74.5 : undefined} deko="bunt" top={notification}
      icon={yes ? { name: 'party-b35f00-44', size: 44, pad: 24 } : call ? { name: 'phone-b35f00-26', size: 44, pad: 24 } : { name: 'users-b35f00-44', size: 44, pad: 24 }}
      title={title} titleSize={28} text={text}
      actions={
        <>
          {call && phone.ok && <a className={shared.call} href={`tel:${phone.e164}`}>Jetzt anrufen</a>}
          {call && !phone.ok && <Button kind="primary" className={base.stretch} to="d5-lena-ruft-oma-inge-an">Gesprächshilfe öffnen</Button>}
          <Button kind={call ? 'secondary' : 'primary'} className={base.stretch} to="05-swipen" onClick={() => swipeFor(person, go)}>{no ? 'Etwas anderes suchen' : 'Weitere Vorschläge ansehen'}</Button>
          <Button kind="secondary" className={base.stretch} to="16-deine-naechsten-aktivitaeten">Alle Termine</Button>
        </>
      }
    >
      {rows.length > 0 && (
        <Card pad={17} gap={12} shadow="ring">
          {rows.map((r) => <InfoRow key={r.title} {...r} />)}
        </Card>
      )}
      {p.status === 'zugesagt' && (
        <div>
          <Tap className={shared.link} to="d4-rolf-erinnerung-am-vortag">Vorschau: Erinnerung</Tap>
          <Tap className={shared.link} to="17-rolf-wie-war-s">Demo: So fragen wir danach</Tap>
        </div>
      )}
    </ConfirmPage>
  );
}
