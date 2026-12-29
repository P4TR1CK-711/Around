// A4 Bestätigen
import { CodeStep } from '../../components/form/CodeStep';
import { bestaetigen as d } from '../../data/onboarding/konto';
import { setDemo, update, useStore } from '../../lib/store';
import { isEmail, parsePhone } from '../../lib/validate';
import { useNav } from '../../nav';
import { getZiel, konto, resetFlow, setFlow, setZiel } from './flow';
import { Screen } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Lead, Title } from './parts/Text';

export const routes = { 'a4-bestaetigen': Bestaetigen };

export default function Bestaetigen() {
  const { go } = useNav();
  const { user } = useStore();
  const byMail = !user.kontakt || isEmail(user.kontakt);
  const p = parsePhone(user.kontakt);
  const shown = !user.kontakt ? 'deine E-Mail-Adresse' : !byMail && p.ok ? p.pretty : user.kontakt;
  const done = () => {
    konto.passwort = '';
    konto.consent = false;
    // Ein eigenes Konto startet ohne Beispielpersonen.
    setDemo(false);
    update({ persona: '', loggedIn: true, loggedOut: false });
    // Wer auf der Startseite schon gewählt hat, wird nicht noch einmal gefragt.
    const ziel = getZiel();
    setZiel('');
    if (!ziel) return go(d.next);
    update({ role: ziel === 'kind' ? 'angehoerige' : ziel });
    resetFlow();
    if (ziel !== 'anbieter') setFlow({ mode: ziel === 'kind' ? 'kind' : 'profil' });
    go({ kind: 'a6-profil-anlegen', angehoerige: 'a5-wen-unterstuetzt-du', selbst: 'b1-gut-lesbar', anbieter: 'c1-wer-bietet-an' }[ziel]);
  };
  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label={d.header} />
      <Title>{byMail ? 'Bitte bestätige deine E-Mail' : 'Bitte bestätige deine Nummer'}</Title>
      <Lead>{`Später kommt hier ein 4-stelliger Code ${byMail ? 'an' : 'per SMS an'} ${shown}.`}</Lead>
      <CodeStep destination={shown} next={d.next} onDone={done} />
    </Screen>
  );
}
