// 17 Handy der Person: Wie war's?
import { Logo } from '../../components/Logo';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Checkbox } from '../../components/form/Fields';
import { useForm } from '../../components/form/useForm';
import { isPast } from '../../lib/status';
import { firstName, updateProposal, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { cx } from './parts/cx';
import { Deko } from './parts/Deko';
import { NoProposal } from './parts/NoProposal';
import { Note } from './parts/Note';
import { OfferPhoto } from './parts/OfferPhoto';
import { Page, Spacer } from './parts/Page';
import { PhonePill } from './parts/PhonePill';
import { Photo } from './parts/Photo';
import { useProposal, type Current } from './parts/useProposal';
import s from './WieWars.module.css';

export const routes = { '17-rolf-wie-war-s': WieWars };

const ratings = [
  { icon: 'smile-b35f00-34', label: 'Super' },
  { icon: 'meh-6e6475-34', label: 'Ganz okay' },
  { icon: 'frown-6e6475-34', label: 'Nicht meins' },
];

export default function WieWars() {
  const c = useProposal();
  return c ? <Feedback key={c.p.id} c={c} /> : <NoProposal />;
}

function Feedback({ c: { p, person, offer, user, date } }: { c: Current }) {
  const { go } = useNav();
  const f = useForm({ rating: p.rating ?? '', again: p.again === false ? '' : 'ja', stars: String(p.stars ?? 0) }, {}, `feedback-${p.id}`);
  const empfaenger = useStore().role === 'empfaenger';
  const next = empfaenger ? 'r1-fuer-mich' : '18-lena-rueckblick';
  const [missing, setMissing] = useState(false);
  const stars = +f.values.stars;
  const rate = (label: string) => {
    setMissing(false);
    f.set('rating', label);
    f.set('again', label === 'Nicht meins' ? '' : 'ja');
  };
  const send = () => {
    if (!f.values.rating) return setMissing(true);
    f.submit((v) => {
      updateProposal(p.id, { rating: v.rating, again: v.again === 'ja', stars: +v.stars || undefined, status: 'vorbei' });
      go(next);
    });
  };
  return (
    <Page bg="var(--weiss)" gap={10} framed={false}>
      <Deko tone="bunt" size="b" />
      <PhonePill person={person} />
      {!isPast(date) && <Note icon={{ name: 'info-b35f00-20', size: 20 }}>Demo: Wir tun so, als wäre der Termin schon vorbei.</Note>}
      <Logo layout="hoch" className={s.logo} />
      <OfferPhoto offer={offer} className={s.photo} />
      <p className={cx(base.line, s.title)}>{firstName(person.name)}, wie war's bei „{offer.title}“?</p>
      <p className={cx(base.line, s.text)}>{person.me ? 'Ein Tipp reicht. So passen die nächsten Vorschläge besser.' : `Ein Tipp reicht. ${user} sieht deine Antwort.`}</p>
      <div className={s.ratings} role="radiogroup" aria-label="Wie war es?">
        {ratings.map((r) => {
          const on = r.label === f.values.rating;
          return (
            <button key={r.label} type="button" role="radio" aria-checked={on} className={cx(s.rating, on ? s.ratingOn : s.ratingOff)} onClick={() => rate(r.label)}>
              <span className={s.smile}><Icon name={r.icon} /></span>
              <span className={cx(base.nowrap, s.ratingLabel)}>{r.label}</span>
            </button>
          );
        })}
      </div>
      {missing && <p className={cx(base.line, s.error)} role="alert">Bitte tipp an, wie es war.</p>}
      <Card pad={16} shadow="warm">
        <Checkbox id="again" checked={f.values.again === 'ja'} onChange={(on) => f.set('again', on ? 'ja' : '')}>Gerne wieder hingehen</Checkbox>
      </Card>
      <div className={s.stars}>
        <p className={s.starsLabel}>Sterne für andere sichtbar vergeben (freiwillig)</p>
        <div role="radiogroup" aria-label="Sterne" className={s.starRow}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} von 5 Sternen`} className={cx(s.star, n <= stars && s.starOn)} onClick={() => f.set('stars', String(stars === n ? 0 : n))}>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" /></svg>
            </button>
          ))}
        </div>
        <p className={s.privacy}>{person.me ? 'Öffentlich sind nur die Sterne. Alles andere bleibt bei dir.' : `Öffentlich sind nur die Sterne. Alles andere bleibt bei dir und ${user}.`}</p>
      </div>
      <Spacer />
      <Button kind="primary" className={base.stretch} to={next} onClick={send}>Antwort senden</Button>
    </Page>
  );
}
