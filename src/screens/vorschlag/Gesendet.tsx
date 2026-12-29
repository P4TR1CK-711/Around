// 08 Vorschlag gesendet: Stand der Dinge
import { Button } from '../../components/Button';
import type { InfoRowData } from '../../data/vorschlag/types';
import { shortDate } from '../../lib/offers';
import { statusText } from '../../lib/status';
import { displayName } from '../../lib/store';
import { useNav } from '../../nav';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { ConfirmPage } from './parts/ConfirmPage';
import { InfoRow } from './parts/InfoRow';
import { NoProposal } from './parts/NoProposal';
import { notForMe } from './parts/notForMe';
import { useProposal } from './parts/useProposal';
import { swipeFor } from './parts/view';

export const routes = { '08-vorschlag-gesendet': notForMe(Gesendet) };

/** „heute, 14:32“ oder „Di, 13. April, 14:32“ */
function sentAt(at: string) {
  const d = new Date(at);
  const day = d.toDateString() === new Date().toDateString() ? 'heute' : shortDate(d.toLocaleDateString('sv-SE'));
  return `${day}, ${d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`;
}

export default function Gesendet() {
  const { go } = useNav();
  const c = useProposal();
  if (!c) return <NoProposal />;
  const { p, person } = c;
  const name = displayName(person);
  const call = p.channel === 'Anruf';
  /** Einladung noch offen: Der Vorschlag wartet, bis die Person zugesagt hat. */
  const wartet = person.status === 'eingeladen' && !call;
  const open = p.status === 'gesendet' || (p.status === 'anruf' && !p.callback);
  const done = (title: string, sub?: string): InfoRowData => ({ tone: 'done', icon: 'check-white-16', title, sub });
  const pending = (title: string, sub: string): InfoRowData => ({ tone: 'pending', icon: 'check-a69dad-16', title, sub });
  const steps = [wartet ? pending('Vorgemerkt', `geht raus, sobald ${name} die Einladung annimmt`) : done(call ? 'Für dein Telefonat notiert' : `Per ${p.channel} gesendet`, sentAt(p.at))];
  if (!call && !wartet) steps.push(open ? pending(`Von ${name} geöffnet`, 'noch nicht') : done(`Von ${name} geöffnet`));
  steps.push(open ? pending(call ? `Anruf bei ${name}` : `Antwort von ${name}`, 'ausstehend') : done(statusText(p, person)));
  return (
    <ConfirmPage
      bg="var(--weiss)" gap={16} confetti={p.status === 'abgesagt' ? undefined : 0} deko="orange" icon={{ name: 'send-b35f00-44', size: 44, pad: 26 }}
      title={!open ? `Stand bei ${name}` : call ? `Ruf ${name} an` : wartet ? 'Dein Vorschlag ist vorgemerkt' : 'Dein Vorschlag ist unterwegs!'} titleSize={26}
      text={!open ? undefined : call ? 'Dein Vorschlag ist notiert. Der Anruf steht noch aus.' : wartet ? `${name} hat deine Einladung noch nicht beantwortet. Danach geht der Vorschlag automatisch raus.` : `${name} bekommt gleich deine Nachricht. Wir sagen dir Bescheid, sobald ${name} antwortet.`}
      actions={
        <>
          <Button kind="primary" className={base.stretch} to="05-swipen" onClick={() => swipeFor(person, go)}>Weitere Vorschläge ansehen</Button>
          <Button kind="secondary" className={base.stretch} to="09-rolf-nachricht-von-lena">Vorschau: Was {name} sieht</Button>
        </>
      }
    >
      <Card pad={17} gap={14} shadow="ring">
        {steps.map((r) => <InfoRow key={r.title} {...r} />)}
      </Card>
    </ConfirmPage>
  );
}
