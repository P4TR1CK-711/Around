// Nutzungsbedingungen und Datenschutz zum Nachlesen
import { Button } from '../../components/Button';
import { datenschutz, nutzungsbedingungen } from '../../data/onboarding/rechtliches';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Lead, Title } from './parts/Text';

export const routes = {
  nutzungsbedingungen: () => <Text d={nutzungsbedingungen} />,
  datenschutz: () => <Text d={datenschutz} />,
};

function Text({ d }: { d: { title: string; absaetze: string[] } }) {
  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label="Zum Nachlesen" />
      <Title>{d.title}</Title>
      {d.absaetze.map((a) => <Lead key={a} size={16}>{a}</Lead>)}
      <Spacer />
      <Button kind="primary" to="back">Zurück</Button>
    </Screen>
  );
}
