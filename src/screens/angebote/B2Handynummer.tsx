// B2 Handynummer
import { Button } from '../../components/Button';
import { PhoneInput } from '../../components/form/Fields';
import { dependsOn, useForm } from '../../components/form/useForm';
import { handynummer as d, schrittLabels, REGISTRIERUNG_SCHRITTE } from '../../data/angebote/registrierung';
import { lenaDaten } from '../../lib/beispiel';
import { update, useStore } from '../../lib/store';
import { isEmail, parsePhone, phone } from '../../lib/validate';
import { useNav } from '../../nav';
import { Notice } from './parts/Notice';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Lead } from './parts/Text';
import s from './B2Handynummer.module.css';

export const routes = { 'b2-handynummer': B2Handynummer };

export default function B2Handynummer() {
  const { go } = useNav();
  const { self, user } = useStore();
  // Ist das Konto auf eine Handynummer angelegt, steht sie schon da.
  const account = user.kontakt && !isEmail(user.kontakt) ? parsePhone(user.kontakt) : null;
  type V = { phone: string; cc: string };
  const f = useForm<V>({ phone: self.phone || (account?.ok ? account.pretty : lenaDaten().phone ?? ''), cc: self.cc }, { phone: dependsOn<V>((v) => phone(v.cc, true)) }, 'b2');
  return (
    <ScreenFrame gap={16}>
      <StepHeader back="back" label={schrittLabels[1]} progress={{ current: 1, total: REGISTRIERUNG_SCHRITTE }} />
      <Heading size={30}>{d.title}</Heading>
      <Lead size={19}>{d.lead}</Lead>
      <PhoneInput {...f.field('phone')} label="Handynummer" large cc={f.values.cc} onCc={(c) => f.set('cc', c)} placeholder="0151 9876543" hint="Zum Beispiel 0151 9876543" />
      <Notice icon={d.noticeIcon} iconSize={22} tone="plain">{d.notice}</Notice>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={() => f.submit((v) => { update({ self: { ...self, phone: v.phone.trim(), cc: v.cc } }); go('b2b-code-eingeben'); })}>{d.action}</Button>
    </ScreenFrame>
  );
}
