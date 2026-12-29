// 09 Handy der Person: Nachricht vom Benutzer
import { Logo } from '../../components/Logo';
import { Icon } from '../../components/Icon';
import { Tap } from '../../components/Tap';
import { shortDate } from '../../lib/offers';
import { firstName, useStore } from '../../lib/store';
import base from './parts/base.module.css';
import { cx } from './parts/cx';
import { Deko } from './parts/Deko';
import { NoProposal } from './parts/NoProposal';
import { notForMe } from './parts/notForMe';
import { Page, Spacer } from './parts/Page';
import shared from './parts/person.module.css';
import { PhonePill } from './parts/PhonePill';
import { Photo } from './parts/Photo';
import { useProposal } from './parts/useProposal';
import { defaultMessage, isHidden, town } from './parts/view';
import s from './NachrichtVonLena.module.css';

export const routes = { '09-rolf-nachricht-von-lena': notForMe(NachrichtVonLena) };

export default function NachrichtVonLena() {
  const c = useProposal();
  const empfaenger = useStore().role === 'empfaenger';
  if (!c) return <NoProposal />;
  const { p, person, offer, user, photo, when } = c;
  const first = firstName(person.name);
  const sent = new Date(p.at);
  const slug = first.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
  return (
    <Page bg="var(--hintergrund)" gap={14}>
      <Deko tone="bunt" />
      <PhonePill person={person} />
      <div className={s.contact}>
        <Photo src={photo} className={s.avatar} />
        <div className={s.contactText}>
          <p className={cx(base.line, s.name)}>{user}</p>
          <p className={cx(base.line, s.contactSub)}>{p.channel === 'Anruf' ? 'Notiz zum Anruf' : `Nachricht per ${p.channel}`}</p>
        </div>
      </div>
      <p className={cx(base.line, s.day)}>{sent.toDateString() === new Date().toDateString() ? 'Heute' : shortDate(sent.toLocaleDateString('sv-SE'))}</p>
      <div className={s.bubble}>
        <p className={cx(base.line, s.message)}>{p.message || defaultMessage(person, offer, p.companion)}</p>
        <p className={cx(base.line, s.time)}>{sent.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</p>
      </div>
      <Tap className={s.preview} to="10-rolf-zusagen-oder-absagen">
        <div className={s.previewHead}>
          <Logo layout="hoch" className={s.logo} />
          <p className={cx(base.fill, s.forLabel)}>für {first}</p>
        </div>
        <div className={s.previewBody}>
          <p className={cx(base.line, s.previewTitle)}>{isHidden(person) ? `${user} hat etwas für dich ausgesucht` : offer.title}</p>
          <p className={cx(base.line, s.when)}>{when} · {town(offer.place)}</p>
          <div className={s.linkRow}>
            <span className={s.linkIcon}><Icon name="link-b35f00-18" /></span>
            <p className={cx(base.fill, s.link)}>around.app/r/{slug}</p>
          </div>
        </div>
      </Tap>
      <p className={cx(base.line, s.note)}>Tippen öffnet eine einfache Webseite – ohne Anmeldung.</p>
      <Spacer />
      <div className={s.input} aria-hidden>
        <p className={cx(base.fill, s.inputText)}>Nachricht</p>
      </div>
      <Tap className={shared.link} to={empfaenger ? 'r1-fuer-mich' : '08-vorschlag-gesendet'}>{empfaenger ? 'Zu deinen Vorschlägen' : 'Zurück zu deiner Ansicht'}</Tap>
    </Page>
  );
}
