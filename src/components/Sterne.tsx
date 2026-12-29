import { anzahlText, bewertungFor, schnittText } from '../lib/bewertung';
import type { Offer } from '../lib/offers';
import { useStore } from '../lib/store';
import s from './Sterne.module.css';

/** „★ 4,8 (12)“ oder ausführlich „★ 4,8 aus 12 Bewertungen“. Ohne Bewertung: nichts, ausführlich ein Hinweis. */
export function Sterne({ offer, lang, className = '' }: { offer: Offer; lang?: boolean; className?: string }) {
  const b = bewertungFor(offer, useStore());
  if (!b) return lang ? <span className={`${s.root} ${className}`}>Noch keine Bewertungen</span> : null;
  return (
    <span className={`${s.root} ${className}`}>
      <svg aria-hidden viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" /></svg>
      <span aria-hidden={!lang}>{schnittText(b)}{lang ? ` aus ${anzahlText(b)}` : ` (${b.anzahl})`}</span>
      {!lang && <span className="sr-only">{`${schnittText(b)} von 5 Sternen, ${anzahlText(b)}`}</span>}
    </span>
  );
}
