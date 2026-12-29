// 10 Handy der Person: zusagen oder absagen
import { Button } from '../../components/Button';
import { statusText } from '../../lib/status';
import { firstName, updateProposal, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { spokenText, Vorlesen } from '../swipen/Vorlesen';
import { BackBar } from './parts/BackBar';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { cx } from './parts/cx';
import { Deko } from './parts/Deko';
import { InfoRow } from './parts/InfoRow';
import { NoProposal } from './parts/NoProposal';
import { notForMe } from './parts/notForMe';
import { Note } from './parts/Note';
import { OfferPhoto } from './parts/OfferPhoto';
import { Page, Spacer } from './parts/Page';
import shared from './parts/person.module.css';
import { PhonePill } from './parts/PhonePill';
import { Photo } from './parts/Photo';
import { useProposal } from './parts/useProposal';
import { sameDayText } from './parts/sameDay';
import { factsFor, isHidden, placeFor } from './parts/view';
import s from './ZusagenOderAbsagen.module.css';

export const routes = { '10-rolf-zusagen-oder-absagen': notForMe(ZusagenOderAbsagen) };

export default function ZusagenOderAbsagen() {
  const { go } = useNav();
  const c = useProposal();
  const state = useStore();
  const empfaenger = state.role === 'empfaenger';
  if (!c) return <NoProposal />;
  const { p, person, offer, user, photo, date } = c;
  // Wer die Antwort schon gegeben hat, sieht beim Nachlesen nur den Stand
  const answered = empfaenger && p.status !== 'gesendet' && !(p.status === 'anruf' && !p.callback);
  const hidden = isHidden(person);
  const overlap = answered ? '' : sameDayText(state, person, date, offer.id);
  const spoken = spokenText(offer, {
    title: hidden ? 'Eine kleine Überraschung' : offer.title,
    when: factsFor(c)[0].title + (date && offer.time ? `, ${offer.time} Uhr` : ''),
    place: placeFor(person, offer),
    text: hidden ? offer.hint : offer.about,
  });
  const yes = () => {
    updateProposal(p.id, { status: 'zugesagt', reasons: undefined, cancelled: undefined, callback: undefined });
    go('11-rolf-du-bist-dabei');
  };
  return (
    <Page bg="var(--weiss)" gap={10}>
      <Deko tone="orange" />
      <PhonePill person={person} />
      {empfaenger && <BackBar label="Deine Vorschläge" />}
      <OfferPhoto offer={offer} hidden={hidden} className={s.activityPhoto} />
      <div className={s.from}>
        <Photo src={photo} className={s.avatar} />
        <p className={cx(base.fill, s.fromText)}>Von {user} für dich ausgesucht</p>
      </div>
      <p className={cx(base.line, s.title)}>{answered ? statusText(p, { ...person, me: true }) : `Hallo ${firstName(person.name)}! Hast du Lust?`}</p>
      <Vorlesen text={spoken} />
      {overlap && <Note icon={{ name: 'info-b35f00-20', size: 20 }}>{overlap}</Note>}
      <Card pad="15px 19px" gap={10} shadow="ring">
        {factsFor(c).map((r) => <InfoRow key={r.title} {...r} />)}
      </Card>
      <Note>
        <p className={cx(base.line, s.noteTitle)}>{hidden ? 'Was genau? Eine kleine Überraschung!' : offer.title}</p>
        <p className={cx(base.line, s.noteText)}>{offer.needs.replace(/([^.!?])$/, '$1.')} Einmal ausprobieren, keine Verpflichtung.</p>
      </Note>
      <Spacer />
      {answered ? (
        <Button kind="primary" className={base.stretch} to="r1-fuer-mich">Zurück zu deinen Vorschlägen</Button>
      ) : (
        <>
      {/* Hält „Ja“ in der Reihe: Ja und Nein sollen gleich gut zu sehen sein, nur „Ja“ festzuhalten würde drängen. */}
      <span hidden />
      <Button kind="primary" className={base.stretch} to="11-rolf-du-bist-dabei" onClick={yes}>Ja, ich probier's</Button>
      <Button kind="secondary" className={base.stretch} to="10b-rolf-anderer-tag">{date ? 'Lieber an einem anderen Tag' : 'Lieber zu einer anderen Zeit'}</Button>
      <button type="button" data-to="10c-rolf-lieber-nicht" className={shared.link} onClick={() => go('10c-rolf-lieber-nicht')}>Nein, danke</button>
        </>
      )}
    </Page>
  );
}
