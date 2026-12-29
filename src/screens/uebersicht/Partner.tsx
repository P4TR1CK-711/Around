// 19 Partner und Treffpunkte vor Ort
import { Logo } from '../../components/Logo';
import { Icon } from '../../components/Icon';
import { TabBar } from '../../components/TabBar';
import { Tap } from '../../components/Tap';
import { partnerAnzeige, partnerKopf, partnerLizenz, partnerTreff } from '../../data/uebersicht/partner';
import s from './Partner.module.css';

export const routes = { '19-partner-und-treffpunkte-vor-ort': Partner };

export default function Partner() {
  return (
    <div className={s.root}>
      <div className={s.head}>
        <Tap className={s.back} to={partnerKopf.zurueck.to} t={partnerKopf.zurueck.t} label="Zurück zu deinen Kontakten"><Icon name="chevl-33213f-22" /></Tap>
        <p className={s.headLabel}>Zurück zu deinen Kontakten</p>
      </div>
      <h1 className={s.title}>{partnerKopf.titel}</h1>
      <p className={s.sub}>{partnerKopf.untertitel}</p>
      <div className={s.card}>
        <span className={s.iconBox}><Icon name="pin-b35f00-24" /></span>
        <div className={s.cardText}>
          <p className={s.cardTitle}>{partnerTreff.name}</p>
          <p className={s.cardMeta}>{partnerTreff.zeit}</p>
          <p className={s.cardHint}>{partnerTreff.hinweis}</p>
        </div>
      </div>
      <div className={s.license}>
        <span className={s.licenseLogo}><Logo layout="quer" tone="farbig" className={s.nurZeichen} /></span>
        <div>
          <p className={s.licenseTitle}>{partnerLizenz.titel}</p>
          <p className={s.licenseStatus}>{partnerLizenz.status}</p>
        </div>
      </div>
      <p className={s.licenseText}>{partnerLizenz.beschreibung}</p>
      <div className={s.ad}>
        <div className={s.adHead}>
          <span className={s.adBadge}>{partnerAnzeige.badge}</span>
          <span className={s.adFrom}>{partnerAnzeige.absender}</span>
        </div>
        <p className={s.adTitle}>{partnerAnzeige.titel}</p>
        <p className={s.adText}>{partnerAnzeige.zeilen.join(' ')}</p>
        <p className={s.adHint}>{partnerAnzeige.hinweis}</p>
      </div>
      <TabBar active="kontakte" />
    </div>
  );
}
