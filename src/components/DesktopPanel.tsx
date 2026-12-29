// Erklärung neben dem Telefonrahmen, nur auf breiten Bildschirmen sichtbar
import qr from '../assets/qr.png';
import { enterPersona, personas } from '../lib/personas';
import { useStore } from '../lib/store';
import { useNav } from '../nav';
import { Logo } from './Logo';
import s from './DesktopPanel.module.css';

const schritte = ['Aussuchen, für wen du suchst.', 'Vorschläge wischen: rechts Ja, links Nein.', 'Zusagen, absagen oder gemeinsam hingehen.'];

export function DesktopPanel() {
  const { go } = useNav();
  const { persona } = useStore();
  return (
    <aside className={s.panel} aria-label="Über den Prototyp">
      <Logo className={s.logo} />
      <h2 className={s.titel}>Gemeinsam Neues entdecken. Direkt um die Ecke.</h2>
      <p className={s.text}>AROUND findet Aktivitäten, Hobbys, kleine Jobs und Ehrenamt in der Nähe. Für dein Kind, für Oma und Opa oder für dich selbst.</p>
      <section>
        <h3 className={s.zwischen}>So funktioniert es</h3>
        <ol className={s.schritte}>
          {schritte.map((t) => <li key={t}>{t}</li>)}
        </ol>
      </section>
      <section>
        <h3 className={s.zwischen}>Direkt ausprobieren als</h3>
        <ul className={s.personen}>
          {personas.map((p) => (
            <li key={p.id}>
              <button type="button" className={s.person} aria-current={p.id === persona || undefined} onClick={() => { enterPersona(p.id); go(p.start); }}>
                <img className={s.foto} src={p.photo} alt="" />
                <span>{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div className={s.handy}>
        <img className={s.qr} src={qr} width={111} height={111} alt="QR-Code zu around-prototyp.netlify.app" />
        <div>
          <p className={s.handyTitel}>Auf dem Handy öffnen</p>
          <p className={s.hinweis}>Klickbarer Prototyp. Alle Personen und Angebote sind erfunden.</p>
        </div>
      </div>
    </aside>
  );
}
