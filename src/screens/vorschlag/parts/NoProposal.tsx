import { useStore } from '../../../lib/store';
import { Button } from '../../../components/Button';
import base from './base.module.css';
import { ConfirmPage } from './ConfirmPage';

/** Ersatz-Screen, wenn es (noch) keinen Vorschlag gibt. */
export function NoProposal() {
  const empfaenger = useStore().role === 'empfaenger';
  return (
    <ConfirmPage
      bg="var(--weiss)" gap={16} deko="orange" icon={{ name: 'send-b35f00-44', size: 44, pad: 26 }}
      title="Hier ist noch kein Vorschlag" titleSize={26} text={empfaenger ? 'Sobald es etwas Neues gibt, siehst du es hier.' : 'Such dir etwas Passendes aus und schlag es vor.'}
      actions={<Button kind="primary" className={base.stretch} to={empfaenger ? 'r1-fuer-mich' : '05-swipen'}>{empfaenger ? 'Zu deinen Vorschlägen' : 'Vorschläge ansehen'}</Button>}
    />
  );
}
