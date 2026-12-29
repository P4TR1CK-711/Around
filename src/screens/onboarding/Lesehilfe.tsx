// Lesehilfe: Schrift größer stellen, ohne Konto erreichbar
import { Button } from '../../components/Button';
import { Lesbarkeit } from './parts/Lesbarkeit';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Lead, Title } from './parts/Text';

export const routes = { lesehilfe: Lesehilfe };

export default function Lesehilfe() {
  return (
    <Screen variant="flow" gap={16}>
      <StepHeader to="back" label="Lesehilfe" />
      <Title>Schrift und Vorlesen</Title>
      <Lesbarkeit />
      <Lead size={16}>Die Einstellung gilt sofort in der ganzen App.</Lead>
      <Spacer />
      <Button kind="primary" to="back">Fertig</Button>
    </Screen>
  );
}
