// C1 Wer bietet an?
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Tap } from '../../components/Tap';
import { werBietetAn as d } from '../../data/angebote/angebot';
import { getState, update, type ProviderKind } from '../../lib/store';
import { useNav } from '../../nav';
import { Notice } from './parts/Notice';
import { chooseKind, formRoute, KOMMUNE_KEY } from './parts/offer';
import { OptionCard } from './parts/OptionCard';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading } from './parts/Text';
import s from './C1WerBietetAn.module.css';

export const routes = { 'c1-wer-bietet-an': C1WerBietetAn };

export default function C1WerBietetAn() {
  const { go } = useNav();
  const { provider } = getState();
  const [picked, setPicked] = useState<ProviderKind>(() => getState().provider?.kind ?? 'privat');
  // Wer für diese Art schon angemeldet ist, landet direkt im Formular.
  const next = () => {
    update({ role: 'anbieter' });
    if (getState().provider?.kind === picked) return go(formRoute[picked]);
    chooseKind(picked);
    go('c1b-anbieter-profil');
  };
  return (
    <ScreenFrame gap={14}>
      <StepHeader back="back" label={d.headerLabel} />
      <Heading size={28}>{d.title}</Heading>
      <div role="radiogroup" aria-label={d.title} className={s.list}>
        {d.types.map((t) => <OptionCard key={t.kind} icon={t.icon} title={t.title} text={t.text} selected={t.kind === picked} checkIcon={d.checkIcon} onSelect={() => setPicked(t.kind as ProviderKind)} />)}
      </div>
      {provider && <p className={s.angemeldet}>{`Angemeldet als ${d.types.find((t) => t.kind === provider.kind)!.title}. Du kannst auch eine andere Art wählen.`}</p>}
      <Notice icon={d.noticeIcon} iconSize={20} tone="strong">{d.notice}</Notice>
      <Tap className={s.priceLink} to={d.priceLink.to}>
        <span className={s.icon}><Icon name={d.priceLink.icon} /></span>
        <p className={s.priceText}>{d.priceLink.text}</p>
        <span className={s.icon}><Icon name={d.priceLink.chevron} /></span>
      </Tap>
      <button type="button" className={s.kommune} onClick={() => { sessionStorage.setItem(KOMMUNE_KEY, '1'); go(d.priceLink.to); }}>{d.kommuneLink}</button>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{d.action}</Button>
    </ScreenFrame>
  );
}
