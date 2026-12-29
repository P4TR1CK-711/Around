// C4 Vorschau & Prüfung: der Entwurf so, wie er als Wischkarte erscheint
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { toast } from '../../components/Toast';
import { vorschau as d } from '../../data/angebote/angebot';
import { categories, whenText } from '../../lib/offers';
import { useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { audienceText } from './parts/Audience';
import { Notice } from './parts/Notice';
import { formRoute, LIMIT_TEXT, plaetze, previewOffer, publish } from './parts/offer';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Lead } from './parts/Text';
import s from './C4VorschauUndPruefung.module.css';

export const routes = { 'c4-vorschau-und-pruefung': C4VorschauUndPruefung };

export default function C4VorschauUndPruefung() {
  const { go } = useNav();
  const { offer: draft, provider } = useStore();
  if (!draft?.title) {
    return (
      <ScreenFrame gap={12}>
        <StepHeader back="back" label={d.headerLabel} />
        <Heading size={24}>Kein Entwurf offen</Heading>
        <Lead size={15}>Deine Angebote findest du in der Übersicht.</Lead>
        <Spacer />
        <Button kind="primary" className={s.btn} to="13-verein-uebersicht">Zur Übersicht</Button>
      </ScreenFrame>
    );
  }
  const o = previewOffer(draft);
  const audience = audienceText(draft);
  const details = [
    { icon: 'pin-6e6475-18', text: `${o.org} · ${o.place}` },
    { icon: 'clock-6e6475-18', text: draft.kind === 'firma' ? whenText(o) : `${whenText(o)} · ${plaetze(draft.seats)}` },
    ...(audience ? [{ icon: 'smile-b35f00-18', text: audience }] : []),
    ...draft.requirements.map((r) => ({ icon: 'check-6e6475-16', text: r })),
  ];
  const submit = () => {
    if (!publish(draft)) toast(LIMIT_TEXT);
    else toast(provider?.verified ? 'Veröffentlicht. Dein Angebot ist online.' : 'Eingereicht. Wir prüfen dein Angebot, meist in unter 24 Stunden.');
    go('13-verein-uebersicht');
  };
  return (
    <ScreenFrame gap={12}>
      <StepHeader back="back" label={d.headerLabel} />
      <Heading size={24}>{d.title}</Heading>
      <div className={s.card}>
        <div className={s.photo} style={{ backgroundImage: `url("${o.photo}")` }} />
        <div className={s.row}>
          {[categories.find((c) => c.id === o.category)!.single, o.price].map((t) => <div key={t} className={s.tag}><p className={s.tagText}>{t.toUpperCase()}</p></div>)}
        </div>
        <p className={s.title}>{o.title}</p>
        {details.map((row) => (
          <div key={row.text} className={s.row}>
            <span className={s.icon}><Icon name={row.icon} /></span>
            <p className={s.detail}>{row.text}</p>
          </div>
        ))}
        {draft.description && <p className={s.about}>{draft.description}</p>}
      </div>
      {draft.kind === 'privat' && <p className={s.note}>{d.addressNote}</p>}
      {!provider?.verified && <Notice icon={d.noticeIcon} iconSize={20} tone="strong">{d.notice}</Notice>}
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={submit}>{draft.id ? d.saveLabel : draft.kind === 'firma' ? d.publishFirm : d.publishLabel}</Button>
      {draft.kind !== 'privat' && !draft.id && <p className={s.note}>{draft.kind === 'firma' ? d.payFirm : d.payPackage}</p>}
      <Button kind="secondary" className={s.btn} to={formRoute[draft.kind]}>{d.editLabel}</Button>
    </ScreenFrame>
  );
}
