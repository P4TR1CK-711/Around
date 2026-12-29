// 10c Handy der Person: lieber nicht
import { Button } from '../../components/Button';
import { ChipSelect } from '../../components/form/Fields';
import { useForm } from '../../components/form/useForm';
import { firstName, updateProposal, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { BackBar } from './parts/BackBar';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { ConfirmPage } from './parts/ConfirmPage';
import { cx } from './parts/cx';
import { NoProposal } from './parts/NoProposal';
import { PhonePill } from './parts/PhonePill';
import { useProposal, type Current } from './parts/useProposal';
import { reasonOptions } from './parts/view';
import s from './LieberNicht.module.css';

export const routes = { '10c-rolf-lieber-nicht': LieberNicht };

const question = 'Magst du sagen, warum? (freiwillig)';

export default function LieberNicht() {
  const c = useProposal();
  return c ? <Reasons key={c.p.id} c={c} /> : <NoProposal />;
}

function Reasons({ c: { p, person, user } }: { c: Current }) {
  const { go } = useNav();
  const f = useForm({ reasons: '' }, {}, `absage-${p.id}`);
  const empfaenger = useStore().role === 'empfaenger';
  const reasons = f.values.reasons ? f.values.reasons.split('|') : [];
  const next = empfaenger ? 'r1-fuer-mich' : person.me ? '16-deine-naechsten-aktivitaeten' : '12-lena-rolf-hat-zugesagt';
  const send = () =>
    f.submit(() => {
      // Nach einer Zusage ist es eine Absage, sonst lehnt die Person den Vorschlag ab
      updateProposal(p.id, { status: 'abgesagt', reasons, cancelled: p.status === 'zugesagt' || !!p.cancelled });
      go(next);
    });
  return (
    <ConfirmPage
      bg="var(--weiss)" gap={18} deko="orange" top={empfaenger ? <BackBar label="Zurück" /> : <PhonePill person={person} />} icon={{ name: 'users-b35f00-44', size: 44, pad: 24 }}
      title={`Alles gut, ${firstName(person.name)}!`} titleSize={30} text={person.me ? 'Danke für deine Antwort. Wir haben gern etwas anderes für dich.' : `Danke für deine Antwort. ${user} sucht dir gern etwas anderes aus.`} textTone="strong"
      actions={<Button kind="primary" className={base.stretch} to={next} onClick={send}>Antwort senden</Button>}
    >
      <Card pad={19} gap={12} shadow="ring">
        <p className={cx(base.line, s.label)}>{question}</p>
        <ChipSelect multi size="lg" label={question} options={reasonOptions} value={reasons} onChange={(v) => f.set('reasons', v.join('|'))} />
      </Card>
    </ConfirmPage>
  );
}
