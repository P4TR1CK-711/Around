import type { CSSProperties, ReactNode } from 'react';
import { useNav, type Transition } from '../nav';
import s from './Tap.module.css';

type Props = {
  /** Screen-Slug oder "back". */
  to?: string;
  t?: Transition;
  /** Eigener Handler statt Navigation (Auswahl, Umschalter). */
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
  label?: string;
  /** Für Auswahlkarten: als Radio-Option ausgezeichnet. */
  checked?: boolean;
  children?: ReactNode;
};

/** Klickbare Fläche: Link zu einem Screen oder, mit `onClick`, ein Knopf. Bedienbar mit Enter und Leertaste. */
export function Tap({ to, t = 'smart', onClick, className = '', style, label, checked, children }: Props) {
  const { go } = useNav();
  const act = () => (onClick ? onClick() : to && go(to, t));
  const role = checked !== undefined ? 'radio' : onClick ? 'button' : 'link';
  return (
    <div
      role={role}
      aria-checked={checked}
      tabIndex={0}
      aria-label={label}
      data-to={onClick ? undefined : to}
      className={`${s.tap} ${className}`}
      style={style}
      onClick={(e) => { e.stopPropagation(); act(); }}
      onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) { e.preventDefault(); act(); } }}
    >
      {children}
    </div>
  );
}
