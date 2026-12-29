import { useId } from 'react';
import s from './Logo.module.css';

type Props = {
  /** quer: Zeichen und Schrift nebeneinander (Kopfzeile), hoch: untereinander (Startseiten, Nachrichten) */
  layout?: 'quer' | 'hoch';
  /** farbig: auf Weiß, hell: auf Lila, dunkel: auf Orange */
  tone?: 'farbig' | 'hell' | 'dunkel';
  className?: string;
};

/** AROUND-Logo als Vektorgrafik: zwei verschlungene Ringe mit Punkt, dazu der Schriftzug. Kein Kasten, in jeder Größe scharf. */
export function Logo({ layout = 'quer', tone = 'farbig', className = '' }: Props) {
  const id = useId();
  return (
    <span className={`${s.logo} ${s[layout]} ${s[tone]} ${className}`} role="img" aria-label="AROUND">
      <svg className={s.zeichen} viewBox="0 0 300 352" aria-hidden>
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="var(--ring-1)" /><stop offset="1" stopColor="var(--ring-2)" /></linearGradient>
          {/* Feine Lücke am vorderen Ring, damit die Ringe auch klein als zwei Ringe lesbar sind */}
          <mask id={`${id}h`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="320" height="372"><rect width="300" height="352" fill="#fff" /><circle cx="150" cy="113" r="90" fill="none" strokeWidth="66" stroke="#000" /></mask>
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="320" height="372"><rect width="300" height="352" fill="#fff" /><circle cx="150" cy="206" r="45" fill="#000" /></mask>
        </defs>
        <circle cx="150" cy="200" r="127" fill="none" strokeWidth="45" stroke={`url(#${id}a)`} mask={`url(#${id}h)`} />
        <circle cx="150" cy="113" r="90" fill="none" strokeWidth="44" stroke="var(--ring-vorn)" mask={`url(#${id}m)`} />
        <circle cx="150" cy="206" r="33" fill="var(--punkt)" />
      </svg>
      <svg className={s.schrift} viewBox="0 0 640 112" fill="none" strokeWidth="23" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 100V46a34 34 0 0 1 68 0v54M12 70h68M120 100V12h36a27 27 0 0 1 0 56h-36M158 68l30 32M356 12v46a35 42 0 0 0 70 0V12M464 100V12l64 88V12M568 12h20a40 44 0 0 1 0 88h-20z" />
        <circle cx="268" cy="56" r="44" />
      </svg>
    </span>
  );
}
