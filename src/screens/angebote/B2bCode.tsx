// B2b Code eingeben (neu: nach „Code schicken“ fehlte die Eingabe des SMS-Codes)
import { CodeStep } from '../../components/form/CodeStep';
import { schrittLabels, REGISTRIERUNG_SCHRITTE } from '../../data/angebote/registrierung';
import { useStore } from '../../lib/store';
import { parsePhone } from '../../lib/validate';
import { useNav } from '../../nav';
import { ScreenFrame } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Lead } from './parts/Text';

export const routes = { 'b2b-code-eingeben': B2bCode };

export default function B2bCode() {
  const { go } = useNav();
  const { self } = useStore();
  const p = parsePhone(self.phone || '0151 9876543', self.cc);
  const shown = p.ok ? p.pretty : self.phone;
  return (
    <ScreenFrame gap={16}>
      <StepHeader back="b2-handynummer" label={schrittLabels[1]} progress={{ current: 2, total: REGISTRIERUNG_SCHRITTE }} />
      <Heading size={30}>Gib vier Zahlen ein</Heading>
      <Lead size={19}>{`Später kommt hier ein Code per SMS an ${shown}.`}</Lead>
      <CodeStep destination={shown} next="b3-ueber-mich" onDone={() => go('b3-ueber-mich')} />
    </ScreenFrame>
  );
}
