// B1 Gut lesbar?
import { Button } from '../../components/Button';
import { lesbarkeit as d, schrittLabels, REGISTRIERUNG_SCHRITTE } from '../../data/angebote/registrierung';
import { update, useStore } from '../../lib/store';
import { isEmail, parsePhone } from '../../lib/validate';
import { useNav } from '../../nav';
import { Lesbarkeit } from '../onboarding/parts/Lesbarkeit';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading } from './parts/Text';
import s from './B1GutLesbar.module.css';

export const routes = { 'b1-gut-lesbar': B1GutLesbar };

export default function B1GutLesbar() {
  const { go } = useNav();
  const { self, user, loggedIn, persona } = useStore();
  const next = () => {
    // Das Konto ist schon bestätigt (Nummer oder E-Mail): nicht noch einmal fragen.
    const konto = loggedIn && !persona && user.kontakt && !isEmail(user.kontakt) ? parsePhone(user.kontakt) : null;
    if (konto?.ok && konto.mobile) {
      update({ self: { ...self, phone: konto.pretty, cc: konto.e164.startsWith('+49') ? '49' : self.cc } });
      return go('b3-ueber-mich');
    }
    go(loggedIn && !persona && user.kontakt ? 'b3-ueber-mich' : 'b2-handynummer');
  };
  return (
    <ScreenFrame gap={16}>
      <StepHeader back={d.back} label={schrittLabels[0]} progress={{ current: 1, total: REGISTRIERUNG_SCHRITTE }} />
      <Heading size={30}>{d.title}</Heading>
      <Lesbarkeit />
      <p className={s.hint}>{d.hint}</p>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>Weiter</Button>
    </ScreenFrame>
  );
}
