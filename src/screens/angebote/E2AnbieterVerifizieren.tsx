// E2 Anbieter verifizieren
import { Button } from '../../components/Button';
import { Dashed } from '../../components/Dashed';
import { Icon } from '../../components/Icon';
import { preise, verifizierung as d } from '../../data/angebote/preise';
import type { VerificationStepData } from '../../data/angebote/types';
import { useStore, type Provider } from '../../lib/store';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Lead } from './parts/Text';
import { VerifyRow } from './parts/VerifyRow';
import s from './E2AnbieterVerifizieren.module.css';

export const routes = { 'e2-anbieter-verifizieren': E2AnbieterVerifizieren };

const planByKind = { privat: 'Privatperson', verein: 'Verein', firma: 'Unternehmen', kommune: 'Kommune' };

function stepsFor(p: Provider): VerificationStepData[] {
  const plan = preise.plans.find((x) => x.title === (p.plan || planByKind[p.kind]))!;
  const check = p.verified ? ({ status: 'done', statusLabel: 'Geprüft' } as const) : ({ status: 'pending', statusLabel: 'In Prüfung' } as const);
  const steps: VerificationStepData[] = [
    { icon: 'user-b35f00-20', tone: 'orange', title: 'Kontaktdaten', text: [p.contact, p.email].filter(Boolean).join(' · '), status: check.status, statusLabel: p.verified ? 'Geprüft' : 'Angegeben' },
    p.kind === 'kommune'
      ? { icon: 'building-b35f00-20', tone: 'orange', title: 'Gemeinde oder Stadt', text: `${p.name} · ${p.register}`, ...check }
      : { icon: 'building-b35f00-20', tone: 'orange', title: p.kind === 'verein' ? 'Vereinsregister' : 'Handelsregister', text: p.register || 'Ohne Registereintrag: wir rufen kurz an', ...check },
  ];
  if (p.kind === 'verein') steps.push({ icon: 'shield-5b3fa8-20', tone: 'lila', title: 'Erweitertes Führungszeugnis', text: 'Für Kinder- und Seniorenangebote. Kannst du später nachreichen.', status: 'pending', statusLabel: 'Folgt' });
  steps.push({ icon: 'euro-b35f00-20-2', tone: 'orange', title: 'Zahlung', text: `${plan.price} ${plan.unit}`, status: 'pending', statusLabel: 'Auf Rechnung' });
  return steps;
}

export default function E2AnbieterVerifizieren() {
  const { provider } = useStore();
  if (!provider || provider.kind === 'privat') {
    return (
      <ScreenFrame gap={12} top={54}>
        <StepHeader back="e1-preise-fuer-anbieter" label="Prüfung" />
        <Heading size={26}>Noch nichts zu prüfen</Heading>
        <Lead size={15}>Melde zuerst deinen Verein, dein Unternehmen oder deine Gemeinde an.</Lead>
        <Spacer />
        <Button kind="primary" className={s.btn} to="c1-wer-bietet-an">Jetzt anmelden</Button>
      </ScreenFrame>
    );
  }
  return (
    <ScreenFrame gap={12} top={54}>
      <StepHeader back="e1-preise-fuer-anbieter" label={d.headerLabel} progress={d.progress} />
      <Heading size={26}>{d.title}</Heading>
      <Lead size={15}>{d.lead}</Lead>
      {stepsFor(provider).map((step) => <VerifyRow key={step.title} {...step} />)}
      <div className={s.seal}>
        <Dashed color="var(--orange)" width={2} radius={16} />
        <div className={s.sealIcon}>
          <span className={s.icon}><Icon name={d.seal.icon} /></span>
        </div>
        <div className={s.sealTexts}>
          <p className={s.sealTitle}>{d.seal.title}</p>
          <p className={s.sealText}>{d.seal.text}</p>
        </div>
      </div>
      <Spacer />
      <Button kind="primary" className={s.btn} to="13-verein-uebersicht">{d.action}</Button>
    </ScreenFrame>
  );
}
