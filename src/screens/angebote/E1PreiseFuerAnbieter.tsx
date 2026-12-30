// E1 Preise für Anbieter
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { toast } from '../../components/Toast';
import { PLUS, preise as d } from '../../data/angebote/preise';
import { getState, update, type ProviderKind } from '../../lib/store';
import { useNav } from '../../nav';
import { chooseKind, FREE_OFFERS, hasPlus, PICK_KEY, privateCount, SIGNUP_KEY } from './parts/offer';
import { PriceRow } from './parts/PriceRow';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Lead } from './parts/Text';
import s from './E1PreiseFuerAnbieter.module.css';

export const routes = { 'e1-preise-fuer-anbieter': E1PreiseFuerAnbieter };

const kinds: Record<string, ProviderKind> = { Privatperson: 'privat', [PLUS]: 'privat', Verein: 'verein', Unternehmen: 'firma', Kommune: 'kommune' };

export default function E1PreiseFuerAnbieter() {
  const { go } = useNav();
  const { provider } = getState();
  const [picked, setPicked] = useState(() => {
    const kind = provider?.kind ?? 'verein';
    // Vorwahl von außen, sonst der eigene Plan, sonst der erste Plan der eigenen Art.
    const title = sessionStorage.getItem(PICK_KEY) ?? (provider?.plan && kinds[provider.plan] === kind ? provider.plan : '');
    return Math.max(0, d.plans.findIndex((p) => (title ? p.title === title : kinds[p.title] === kind)));
  });
  /** Wechsel zu kostenlos abgelehnt, weil noch zu viele Angebote da sind. */
  const [zuViele, setZuViele] = useState(false);
  useEffect(() => {
    sessionStorage.removeItem(PICK_KEY);
    sessionStorage.removeItem(SIGNUP_KEY);
  }, []);
  // Während der Anmeldung ist die Preiswahl der zweite Schritt.
  const anmeldung = !!provider && provider.kind !== 'privat' && !provider.verified;
  const plan = d.plans[picked];
  const kind = kinds[plan.title];
  const matching = provider?.kind === kind;
  const fertig = matching && !!provider?.verified;
  const art = kind === 'kommune' ? 'Gemeinde' : plan.title;

  const plus = plan.title === PLUS;
  const booked = hasPlus();

  const label = kind === 'privat'
    ? !matching
      ? 'Als Privatperson anmelden'
      : plus && !booked
        ? `${PLUS} buchen (${plan.price.replace(' ', '\u00a0')}/Monat)`
        : !plus && booked ? 'Zu kostenlos wechseln' : fertig || booked ? 'Zurück zur Übersicht' : 'Weiter zur Übersicht'
    : fertig
      ? 'Zurück zur Übersicht'
      : !matching
        ? !provider && kind !== 'kommune' ? 'Erst anmelden' : `Als ${art} anmelden`
        : kind === 'verein' ? `Vereinspaket buchen (${plan.price}/Jahr)` : kind === 'kommune' ? `Kommunen-Paket buchen (${plan.price.replace(' ', '\u00a0')}/Jahr)` : `Anzeige buchen (${plan.price})`;

  const setPlan = () => update((st) => ({ provider: st.provider && { ...st.provider, plan: plan.title } }));

  const next = () => {
    if (matching && kind === 'privat') {
      if (booked && !plus && privateCount() > FREE_OFFERS) return setZuViele(true);
      setPlan();
      if (plus && !booked) toast(`${PLUS} ist gebucht (Beispiel, es wird nichts berechnet).`);
      if (booked && !plus) toast('Du nutzt jetzt wieder das kostenlose Angebot.');
      return go('13-verein-uebersicht');
    }
    if (fertig) return go('13-verein-uebersicht');
    if (matching) {
      setPlan();
      return go('e2-anbieter-verifizieren');
    }
    if (!provider && kind !== 'privat' && kind !== 'kommune') return go('c1-wer-bietet-an');
    chooseKind(kind, plus ? PLUS : undefined);
    go('c1b-anbieter-profil');
  };

  return (
    <ScreenFrame gap={10} top={54}>
      <StepHeader back="back" label={anmeldung ? `Schritt 2 von 3 · Preise` : d.headerLabel} progress={anmeldung ? { current: 2, total: 3 } : undefined} />
      <Heading size={26}>{d.title}</Heading>
      <Lead size={15}>{d.lead}</Lead>
      <div role="radiogroup" aria-label="Preisplan" className={s.list}>
        {d.plans.map((p, i) => <PriceRow key={p.title} {...p} selected={i === picked} onSelect={() => { setPicked(i); setZuViele(false); }} />)}
      </div>
      <div className={s.provision}>
        <span className={s.icon}><Icon name={d.provisionIcon} /></span>
        <p className={s.text}>{d.provision}</p>
      </div>
      <Spacer />
      {zuViele && <p className={s.hinweis} role="alert">{`Du hast noch ${privateCount()} Angebote. Lösche Angebote, bis nur noch ${FREE_OFFERS} übrig sind. Dann kannst du wechseln.`}</p>}
      <Button kind="primary" className={s.btn} onClick={next}>{label}</Button>
      {zuViele && <Button kind="secondary" className={s.btn} to="13-verein-uebersicht">Zur Übersicht</Button>}
      {kind === 'kommune' && <Button kind="secondary" className={s.btn} to="e3-kommunen-dashboard">Beispiel-Dashboard ansehen</Button>}
    </ScreenFrame>
  );
}
