// E1 Preise für Anbieter
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { preise as d } from '../../data/angebote/preise';
import { getState, update, type ProviderKind } from '../../lib/store';
import { useNav } from '../../nav';
import { chooseKind, KOMMUNE_KEY } from './parts/offer';
import { PriceRow } from './parts/PriceRow';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Lead } from './parts/Text';
import s from './E1PreiseFuerAnbieter.module.css';

export const routes = { 'e1-preise-fuer-anbieter': E1PreiseFuerAnbieter };

const kinds: Record<string, ProviderKind> = { Privatperson: 'privat', Verein: 'verein', Unternehmen: 'firma', Kommune: 'kommune' };

export default function E1PreiseFuerAnbieter() {
  const { go } = useNav();
  const { provider } = getState();
  const [picked, setPicked] = useState(() => {
    const kommune = sessionStorage.getItem(KOMMUNE_KEY);
    return Math.max(0, d.plans.findIndex((p) => (kommune ? p.title === 'Kommune' : kinds[p.title] === (provider?.kind ?? 'verein'))));
  });
  useEffect(() => sessionStorage.removeItem(KOMMUNE_KEY), []);
  // Während der Anmeldung ist die Preiswahl der zweite Schritt.
  const anmeldung = !!provider && provider.kind !== 'privat' && !provider.verified;
  const plan = d.plans[picked];
  const kind = kinds[plan.title];
  const matching = provider?.kind === kind;
  const fertig = matching && !!provider?.verified;
  const art = kind === 'kommune' ? 'Gemeinde' : plan.title;

  const label = fertig
    ? 'Zurück zur Übersicht'
    : kind === 'privat'
      ? matching ? 'Weiter zur Übersicht' : 'Als Privatperson anmelden'
      : !matching
        ? !provider && kind !== 'kommune' ? 'Erst anmelden' : `Als ${art} anmelden`
        : kind === 'verein' ? `Vereinspaket buchen (${plan.price}/Jahr)` : kind === 'kommune' ? `Kommunen-Paket buchen (${plan.price.replace(' ', '\u00a0')}/Jahr)` : `Anzeige buchen (${plan.price})`;

  const next = () => {
    if (fertig) return go('13-verein-uebersicht');
    if (matching) {
      update((st) => ({ provider: st.provider && { ...st.provider, plan: plan.title } }));
      return go(kind === 'privat' ? '13-verein-uebersicht' : 'e2-anbieter-verifizieren');
    }
    if (!provider && kind !== 'privat' && kind !== 'kommune') return go('c1-wer-bietet-an');
    chooseKind(kind);
    go('c1b-anbieter-profil');
  };

  return (
    <ScreenFrame gap={10} top={54}>
      <StepHeader back="back" label={anmeldung ? `Schritt 2 von 3 · Preise` : d.headerLabel} progress={anmeldung ? { current: 2, total: 3 } : undefined} />
      <Heading size={26}>{d.title}</Heading>
      <Lead size={15}>{d.lead}</Lead>
      <div role="radiogroup" aria-label="Preisplan" className={s.list}>
        {d.plans.map((p, i) => <PriceRow key={p.title} {...p} selected={i === picked} onSelect={() => setPicked(i)} />)}
      </div>
      <div className={s.provision}>
        <span className={s.icon}><Icon name={d.provisionIcon} /></span>
        <p className={s.text}>{d.provision}</p>
      </div>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{label}</Button>
      {kind === 'kommune' && <Button kind="secondary" className={s.btn} to="e3-kommunen-dashboard">Beispiel-Dashboard ansehen</Button>}
    </ScreenFrame>
  );
}
