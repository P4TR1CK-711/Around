// „Vorlesen“-Knopf, nur wenn Vorlesen eingeschaltet ist; nochmal tippen beendet
import { useEffect, useState } from 'react';
import { getReadability, speak } from '../../lib/readability';
import { toast } from '../../components/Toast';
import { costText, whenText, type Offer } from '../../lib/offers';
import s from './Vorlesen.module.css';

/** Titel, Wann, Wo, Preis und ein kurzer Text. */
export const spokenText = (o: Offer, { title = o.title, when = whenText(o), place = o.place, text = o.about } = {}) =>
  [title, when, place, costText(o), o.ride ? 'Fahrdienst möglich' : '', text].filter(Boolean).map((t) => t.replace(/[.!?]+$/, '')).join('. ') + '.';

export function Vorlesen({ text, className = '' }: { text: string; className?: string }) {
  const [on, setOn] = useState(false);
  // Beim Verlassen oder bei neuem Inhalt ist Schluss
  useEffect(() => () => { speak(''); setOn(false); }, [text]);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => !speechSynthesis.speaking && !speechSynthesis.pending && setOn(false), 700);
    return () => clearInterval(t);
  }, [on]);
  if (!getReadability().vorlesen) return null;
  const tap = () => {
    if (!speak(on ? '' : text)) return toast('Dieser Browser kann nicht vorlesen.');
    setOn(!on);
  };
  return (
    <button type="button" className={`${s.button} ${className}`} aria-pressed={on} onClick={tap}>
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9v6h4l5 4V5L8 9z" />
        <path d={on ? 'm17 9 5 6m0-6-5 6' : 'M17 8.5a5 5 0 0 1 0 7'} />
      </svg>
      {on ? 'Stopp' : 'Vorlesen'}
    </button>
  );
}
