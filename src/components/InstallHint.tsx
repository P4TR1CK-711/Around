import { useEffect, useState } from 'react';
import s from './InstallHint.module.css';

/** Android und Chrome melden, wenn sich die Seite als App ablegen lässt. */
type Prompt = Event & { prompt: () => Promise<void> };
let angebot: Prompt | null = null;
let neu = () => {};
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); angebot = e as Prompt; neu(); });

const KEY = 'around-app-hinweis';
const alsApp = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
const iphone = () => /iPhone|iPod/.test(navigator.userAgent);
const gesehen = () => { try { return !!localStorage.getItem(KEY); } catch { return true; } };

/** Einmaliger Hinweis auf dem Handy: vom Home-Bildschirm aus läuft AROUND ohne Browserleisten. */
export function InstallHint({ slug }: { slug: string }) {
  const [, zeichne] = useState(0);
  const [weg, setWeg] = useState(gesehen);
  useEffect(() => { neu = () => zeichne((n) => n + 1); return () => { neu = () => {}; }; }, []);
  if (weg || !/^p1/.test(slug) || alsApp() || !matchMedia('(max-width: 480px) and (pointer: coarse)').matches || !(angebot || iphone())) return null;
  const zu = () => { try { localStorage.setItem(KEY, '1'); } catch { /* dann eben beim nächsten Mal wieder */ } setWeg(true); };
  return (
    <aside className={s.hinweis} aria-label="AROUND als App">
      <img src="./icon-192.png" alt="" className={s.icon} />
      <div className={s.text}>
        <p className={s.titel}>Als App öffnen</p>
        <p>{angebot ? 'Ohne Browserleiste, direkt vom Startbildschirm.' : 'Unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.'}</p>
      </div>
      {angebot && <button type="button" className={s.ja} onClick={() => { void angebot?.prompt(); angebot = null; zu(); }}>Ablegen</button>}
      <button type="button" className={s.zu} onClick={zu} aria-label="Hinweis schließen">×</button>
    </aside>
  );
}
