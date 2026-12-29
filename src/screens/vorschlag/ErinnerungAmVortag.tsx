// d4 Handy der Person: Erinnerung am Vortag
import { Logo } from '../../components/Logo';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { addDays, shortDate, timeText } from '../../lib/offers';
import { firstName, updateProposal } from '../../lib/store';
import { useNav } from '../../nav';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { cx } from './parts/cx';
import { NoProposal } from './parts/NoProposal';
import { OfferPhoto } from './parts/OfferPhoto';
import { Page } from './parts/Page';
import { PhonePill } from './parts/PhonePill';
import { Photo } from './parts/Photo';
import { useProposal } from './parts/useProposal';
import { isHidden, placeFor } from './parts/view';
import s from './ErinnerungAmVortag.module.css';

export const routes = { 'd4-rolf-erinnerung-am-vortag': ErinnerungAmVortag };

export default function ErinnerungAmVortag() {
  const { go } = useNav();
  const c = useProposal();
  if (!c) return <NoProposal />;
  const { p, person, offer, user, when, date } = c;
  const hidden = isHidden(person);
  const what = hidden ? 'deine Überraschung' : offer.title;
  const details = [
    date ? `${shortDate(date)}${offer.time ? `, ${timeText(offer)}` : ''}` : when,
    placeFor(person, offer),
    p.companion ? `${user} kommt mit.` : '',
    offer.needs,
  ].filter(Boolean).join('\n');
  const yes = () => {
    updateProposal(p.id, { status: 'zugesagt', cancelled: undefined });
    go('11-rolf-du-bist-dabei');
  };
  return (
    <Page bg="#f3ece4" gap={12} pad="calc(50px - var(--rand, 0px)) 24px 34px 24px" framed={false}>
      <PhonePill person={person} />
      <div className={s.chatHead}>
        <Logo layout="hoch" className={s.logo} />
        <div className={s.chatHeadText}>
          <p className={cx(base.line, s.sender)}>AROUND</p>
          <p className={cx(base.line, s.senderSub)}>{person.me ? 'Deine Erinnerung' : `${p.channel === 'Anruf' ? '' : `über ${p.channel} · `}im Namen von ${user}`}</p>
        </div>
      </div>
      <p className={cx(base.line, s.time)}>{date ? `${shortDate(addDays(date, -1))} · 10:00` : 'Erinnerung'}</p>
      <Card pad={12} gap={10} shadow="warm">
        <OfferPhoto offer={offer} hidden={hidden} className={s.photo} />
        <p className={cx(base.line, s.title)}>Hallo {firstName(person.name)}, {date ? `morgen ist ${what}!` : `denk an ${what}!`}</p>
        <p className={cx(base.line, s.details)}>{details}</p>
        <Button kind="primary" className={base.stretch} to="11-rolf-du-bist-dabei" onClick={yes}>Ich komme</Button>
        <Button kind="secondary" className={base.stretch} to="10c-rolf-lieber-nicht">Ich kann leider nicht</Button>
      </Card>
      <div className={s.hint}>
        <span className={s.hintIcon}><Icon name="info-6e6475-16" /></span>
        <p className={cx(base.fill, s.hintText)}>{person.me ? 'Wenn du absagst, wird der Platz frei.' : `Sagt ${firstName(person.name)} ab, bekommt ${user} sofort Bescheid und der Platz wird frei.`}</p>
      </div>
    </Page>
  );
}
