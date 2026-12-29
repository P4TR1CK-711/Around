// C3 Unternehmen: Job
import { Icon } from '../../components/Icon';
import { unternehmenAngebot as d } from '../../data/angebote/angebot';
import { getState } from '../../lib/store';
import { orgName } from './parts/offer';
import { OfferForm } from './parts/OfferForm';
import s from './C3UnternehmenMinijob.module.css';

export const routes = { 'c3-unternehmen-minijob': C3UnternehmenMinijob };

export default function C3UnternehmenMinijob() {
  const { provider } = getState();
  const firm = provider?.kind === 'firma' ? provider : null;
  const intro = (
    <div className={s.company}>
      <div className={s.logo}>
        <span className={s.logoIcon}><Icon name={d.company.icon} /></span>
      </div>
      <div className={s.companyTexts}>
        <p className={s.strong}>{firm ? `${firm.name}, ${firm.ort}` : orgName('firma')}</p>
        <div className={s.badge}>
          <span className={s.badgeIcon}><Icon name={d.company.badgeIcon} /></span>
          <p className={s.badgeText}>{!firm ? 'Noch nicht angemeldet' : firm.verified ? 'Geprüfter Anbieter' : 'Prüfung läuft'}</p>
        </div>
      </div>
    </div>
  );
  return <OfferForm kind="firma" header={d.headerLabel} intro={intro} footnote={d.price} />;
}
