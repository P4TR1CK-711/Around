// Neben dem Telefonrahmen, nur auf breiten Bildschirmen: links die Personen, rechts die Erklärung zur gewählten Person
import qr from '../assets/qr.png';
import { personas } from '../lib/personas';
import { firstName, useStore } from '../lib/store';
import { useNav } from '../nav';
import { Logo } from './Logo';
import s from './DesktopPanel.module.css';

const allgemein = ['Links eine Person anklicken.', 'Im Handy in der Mitte klicken, wischen und scrollen.', 'Jederzeit links zu einer anderen Person wechseln.'];

export function DesktopPanel() {
  const { als } = useNav();
  const { persona } = useStore();
  return (
    <aside className={s.panel} aria-label="Personen im Prototyp">
      <Logo className={s.logo} />
      <h2 className={s.titel}>Wähle eine Person und schau, wie sie AROUND benutzt</h2>
      <ul className={s.personen}>
        {personas.map((p) => (
          <li key={p.id}>
            <button type="button" className={s.person} aria-current={p.id === persona || undefined} onClick={() => als(p.id)}>
              <img className={s.foto} src={p.photo} alt="" />
              <span className={s.wer}>
                <span className={s.name}>{p.name}, {p.age}</span>
                <span className={s.rolle}>{p.type}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function DesktopGuide() {
  const { persona } = useStore();
  const p = personas.find((x) => x.id === persona);
  return (
    <aside className={s.guide} aria-label="Erklärung">
      <section className={s.karte} aria-live="polite">
        <h2 className={s.zwischen}>{p ? `Du siehst AROUND als ${firstName(p.name)}` : 'So geht es'}</h2>
        {p && <p className={s.text}>{p.text}</p>}
        {p && <h3 className={s.klein}>Das siehst du</h3>}
        {p && <p className={s.text}>{p.siehst}</p>}
        {p && <h3 className={s.klein}>Probier das aus</h3>}
        <ol className={s.schritte}>
          {(p?.probier ?? allgemein).map((t) => <li key={t}>{t}</li>)}
        </ol>
      </section>
      <div className={s.handy}>
        <img className={s.qr} src={qr} width={111} height={111} alt="QR-Code zu around-prototyp.netlify.app" />
        <p className={s.handyTitel}>Klickbarer Prototyp für die Handynutzung</p>
      </div>
      <p className={s.hinweis}>Alle Personen und Angebote sind erfunden.</p>
    </aside>
  );
}
