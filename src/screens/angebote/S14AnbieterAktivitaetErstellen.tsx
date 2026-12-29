// 14 Anbieter: Angebot erstellen (Verein und Gemeinde)
import { aktivitaet as d } from '../../data/angebote/aktivitaet';
import { useStore } from '../../lib/store';
import { orgName } from './parts/offer';
import { OfferForm } from './parts/OfferForm';
import { Label } from './parts/Text';

export const routes = { '14-anbieter-aktivitaet-erstellen': S14AnbieterAktivitaetErstellen };

export default function S14AnbieterAktivitaetErstellen() {
  // Vereine und Gemeinden benutzen dasselbe Formular.
  const kind = useStore().provider?.kind === 'kommune' ? 'kommune' : 'verein';
  return <OfferForm kind={kind} header={d.headerLabel} intro={<Label>{`Angeboten von ${orgName(kind)}`}</Label>} footnote={kind === 'kommune' ? d.priceNoteKommune : d.priceNote} phone />;
}
