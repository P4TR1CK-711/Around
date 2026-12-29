// C2 Privatperson: eigenes Angebot
import { Button } from '../../components/Button';
import { privatAngebot as d } from '../../data/angebote/angebot';
import { draftFor, LIMIT_TEXT, limitReached, orgName } from './parts/offer';
import { OfferForm } from './parts/OfferForm';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Label, Lead } from './parts/Text';
import s from './C2PrivatpersonBingoAbend.module.css';

export const routes = { 'c2-privatperson-bingo-abend': C2PrivatpersonBingoAbend };

export default function C2PrivatpersonBingoAbend() {
  const draft = draftFor('privat');
  if (!limitReached('privat', draft.id)) return <OfferForm kind="privat" header={d.headerLabel} intro={<Label>{`Angeboten von ${orgName('privat')}`}</Label>} footnote="Als Privatperson ist das kostenlos. Höchstens 2 Angebote gleichzeitig." />;
  return (
    <ScreenFrame gap={12}>
      <StepHeader back="back" label={d.headerLabel} />
      <Heading size={24}>Du hast schon 2 Angebote</Heading>
      <Lead size={15}>{LIMIT_TEXT}</Lead>
      <Spacer />
      <Button kind="primary" className={s.btn} to="13-verein-uebersicht">Zur Übersicht</Button>
    </ScreenFrame>
  );
}

