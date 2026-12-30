// C2 Privatperson: eigenes Angebot
import { Button } from '../../components/Button';
import { privatAngebot as d } from '../../data/angebote/angebot';
import { PLUS, preis } from '../../data/angebote/preise';
import { useNav } from '../../nav';
import { draftFor, FREE_OFFERS, hasPlus, LIMIT_TEXT, limitReached, orgName, PICK_KEY, privateCount } from './parts/offer';
import { OfferForm } from './parts/OfferForm';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Label, Lead } from './parts/Text';
import s from './C2PrivatpersonBingoAbend.module.css';

export const routes = { 'c2-privatperson-bingo-abend': C2PrivatpersonBingoAbend };

export default function C2PrivatpersonBingoAbend() {
  const { go } = useNav();
  const draft = draftFor('privat');
  const footnote = hasPlus()
    ? `Mit ${PLUS} kannst du mehr als ${FREE_OFFERS} Angebote gleichzeitig haben (${preis.plus} pro Monat).`
    : `Bis ${FREE_OFFERS} Angebote gleichzeitig sind kostenlos. Mehr gibt es mit ${PLUS} (${preis.plus} pro Monat).`;
  if (!limitReached('privat', draft.id)) return <OfferForm kind="privat" header={d.headerLabel} intro={<Label>{`Angeboten von ${orgName('privat')}`}</Label>} footnote={footnote} />;
  return (
    <ScreenFrame gap={12}>
      <StepHeader back="back" label={d.headerLabel} />
      <Heading size={24}>{`Du hast schon ${privateCount()} Angebote`}</Heading>
      <Lead size={15}>{LIMIT_TEXT}</Lead>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={() => { sessionStorage.setItem(PICK_KEY, PLUS); go('e1-preise-fuer-anbieter'); }}>{`${PLUS} ansehen`}</Button>
      <Button kind="secondary" className={s.btn} to="13-verein-uebersicht">Zur Übersicht</Button>
    </ScreenFrame>
  );
}

