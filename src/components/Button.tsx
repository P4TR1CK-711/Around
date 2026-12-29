import type { ReactNode } from 'react';
import { useNav, type Transition } from '../nav';
import s from './Button.module.css';

type Props = {
  kind: 'primary' | 'secondary' | 'lila';
  /** Ziel-Screen. Mit `onClick` entscheidet der Handler (z. B. nach der Prüfung eines Formulars), ob es weitergeht. */
  to?: string;
  t?: Transition;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
};

/** Haupt-, Zweit- und Lila-Button. Immer ein echtes <button>, damit Tastatur und Screenreader ihn kennen. */
export function Button({ kind, to, t, onClick, className = '', children }: Props) {
  const { go } = useNav();
  const press = onClick ?? (to ? () => go(to, t) : undefined);
  return (
    <button type="button" data-to={to} className={`${s.button} ${s[kind]} ${className}`} onClick={press} aria-disabled={press ? undefined : true}>
      {children}
    </button>
  );
}
