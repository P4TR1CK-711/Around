// Figma 63:535 "E3 Kommunen-Dashboard (Desktop)"
import { Logo } from '../../components/Logo';
import { Icon } from '../../components/Icon';
import { Tap } from '../../components/Tap';
import { toast } from '../../components/Toast';
import {
  altersgruppen, dashboardBeispiel, dashboardDatenschutz, dashboardKennzahlen, dashboardKopf, dashboardLizenz, dashboardLogo, dashboardNavigation,
  dashboardStadt, handlungsbedarf, nutzung, stadtteile,
} from '../../data/uebersicht/dashboard';
import s from './Dashboard.module.css';

export const routes = { 'e3-kommunen-dashboard': Dashboard };

const hoechster = Math.max(...stadtteile.zeilen.map((z) => z.value));

export default function Dashboard() {
  const monat = new Date().toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
  return (
    <div className={s.root}>
      <div className={s.seitenleiste}>
        <Tap className={s.logo} to={dashboardLogo.to} t={dashboardLogo.t}>
          <Logo tone="hell" />
        </Tap>
        <div className={s.stadtBlock}>
          <p className={s.stadt}>{dashboardStadt.name}</p>
          <p className={s.lizenzName}>{dashboardStadt.lizenz}</p>
        </div>
        <nav className={s.nav} aria-label="Hauptnavigation">
          {/* Nur die Übersicht gibt es schon; der Rest ist sichtbar, aber nicht anklickbar. */}
          {dashboardNavigation.map((n) => (
            <p key={n.label} aria-current={n.active ? 'page' : undefined} className={`${s.navEintrag} ${n.active ? s.navAktiv : ''}`}>
              <span className={s.icon}><Icon name={n.icon} /></span>
              <span className={`${s.navText} ${n.active ? s.navTextAktiv : ''}`}>{n.active ? n.label : `${n.label} (bald)`}</span>
            </p>
          ))}
        </nav>
        <div className={s.spacer} />
        <p className={s.datenschutz}>{dashboardDatenschutz}</p>
      </div>
      <div className={s.inhalt}>
        <Tap to="back" label="Zurück" className={s.zurueck}>
          <span className={s.zurueckIcon}><Icon name="chevl-33213f-22" /></span>
          <span className={s.zurueckText}>Zurück</span>
        </Tap>
        <p className={s.beispiel}>{dashboardBeispiel}</p>
        <div className={s.kopf}>
          <div className={s.kopfText}>
            <p className={s.titel}>{`${dashboardKopf.titel} · ${monat}`}</p>
            <p className={s.untertitel}>{dashboardKopf.untertitel}</p>
          </div>
          <button
            type="button"
            className={`${s.berichtButton} ${s.reset}`}
            onClick={() => toast(`${dashboardKopf.button.label} ist im Prototyp nur angedeutet.`)}
          >
            <span className={s.iconSend}><Icon name={dashboardKopf.button.icon} /></span>
            <span className={s.berichtText}>{dashboardKopf.button.label}</span>
          </button>
        </div>
        <div className={`${s.reihe} ${s.kennzahlen}`}>
          {dashboardKennzahlen.map((k) => (
            <div key={k.label} className={`${s.kachel} ${k.hervorgehoben ? s.kachelHervorgehoben : ''}`}>
              <div className={s.kachelIcon}>
                <span className={s.icon}><Icon name={k.icon} /></span>
              </div>
              <p className={s.kachelWert}>{k.value}</p>
              <p className={s.kachelLabel}>{k.label}</p>
              <p className={s.kachelNotiz}>{k.note}</p>
            </div>
          ))}
        </div>
        <div className={s.reihe}>
          <div className={s.stadtteile}>
            <p className={s.kartenTitel}>{stadtteile.titel}</p>
            {stadtteile.zeilen.map((z) => (
              <div key={z.label} className={s.balkenZeile}>
                <p className={s.balkenLabel}>{z.label}</p>
                <div className={s.balkenSpur}>
                  <div className={`${s.balken} ${s[z.ton]}`} style={{ width: `${(z.value / hoechster) * 100}%` }} />
                </div>
                <p className={s.balkenWert}>{z.value}</p>
              </div>
            ))}
            <p className={`${s.kartenTitel} ${s.alterTitel}`}>{altersgruppen.titel}</p>
            <div className={s.alter}>
              {altersgruppen.zeilen.map((a) => (
                <p key={a.label} className={s.legendeText}><strong>{`${a.prozent} %`}</strong>{` ${a.label} (${a.personen})`}</p>
              ))}
            </div>
          </div>
          <div className={s.rechts}>
            <div className={s.nutzung}>
              <p className={s.kartenTitel}>{nutzung.titel}</p>
              <div className={s.segmente}>
                {nutzung.segmente.map((g) => (
                  <div key={g.text} className={`${s.segment} ${s[g.farbe]}`} style={{ width: `${g.prozent}%` }} />
                ))}
              </div>
              {nutzung.segmente.map((g) => (
                <div key={g.text} className={s.legende}>
                  <div className={`${s.legendePunkt} ${s[g.farbe]}`} />
                  <p className={s.legendeText}>{g.text}</p>
                </div>
              ))}
            </div>
            <div className={s.handlungsbedarf}>
              <div className={s.legende}>
                <span className={s.icon}><Icon name={handlungsbedarf.icon} /></span>
                <p className={s.handlungsbedarfTitel}>{handlungsbedarf.titel}</p>
              </div>
              <p className={s.handlungsbedarfText}>{handlungsbedarf.text}</p>
            </div>
          </div>
        </div>
        <div className={s.lizenz}>
          <span className={s.icon}><Icon name={dashboardLizenz.icon} /></span>
          <p className={s.lizenzText}>{dashboardLizenz.text}</p>
        </div>
      </div>
    </div>
  );
}
