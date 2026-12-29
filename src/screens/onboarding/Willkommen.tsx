// 01 Willkommen
import { Logo } from '../../components/Logo';
import { Button } from '../../components/Button';
import { Tap } from '../../components/Tap';
import { willkommen } from '../../data/onboarding/willkommen';
import { withKm, offerById, whenText } from '../../lib/offers';
import { Photo } from './parts/Photo';
import { Screen, Spacer } from './parts/Screen';
import { Lead, Title } from './parts/Text';
import s from './Willkommen.module.css';

export const routes = { '01-willkommen': Willkommen };

export default function Willkommen() {
  // Ein Beispielangebot als Blickfang
  const offer = offerById('a01');
  return (
    <Screen variant="card" gap={16} background="weiss" deko="warm">
      <div className={s.logoRow}>
        <Logo layout="hoch" className={s.logo} />
      </div>
      <div className={s.hero}>
        {offer && (
          <>
            <Photo src={offer.photo} className={s.heroPhoto} />
            <div className={s.activity}>
              <p className={s.tagText}>{willkommen.tag}</p>
              <p className={s.activityTitle}>{offer.title}</p>
              <p className={s.activityMeta}>{withKm(whenText(offer), offer)}</p>
            </div>
          </>
        )}
      </div>
      <Title>{willkommen.headline}</Title>
      <Lead>{willkommen.text}</Lead>
      <Spacer />
      <Button kind="primary" className={s.btn} to={willkommen.start.to}>{willkommen.start.label}</Button>
      <Tap className={s.login} to={willkommen.login.to}>{willkommen.login.label}</Tap>
    </Screen>
  );
}
