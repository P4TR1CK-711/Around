import type { CSSProperties, ReactNode } from 'react';
import s from './Screen.module.css';

type Props = {
  /** card: Willkommens-Screens mit Rundung und Schatten, flow: Konto- und Profil-Screens. */
  variant: 'card' | 'flow';
  gap: number;
  padTop?: number;
  background?: 'hintergrund' | 'weiss';
  /** Farbe der beiden dekorativen Kreise. */
  deko?: 'bunt' | 'warm';
  children: ReactNode;
};

/** Gemeinsame Hülle der Onboarding-Screens mit den dekorativen Eck-Kreisen. */
export function Screen({ variant, gap, padTop = 60, background = 'hintergrund', deko = 'bunt', children }: Props) {
  const style = { '--gap': `${gap}px`, '--pad-top': `${padTop}px`, '--bg': `var(--${background})` } as CSSProperties;
  return (
    <div className={`${s.screen} ${s[variant]} ${s[deko]}`} style={style}>
      <div className={s.dekoOben} />
      <div className={s.dekoUnten} />
      {children}
    </div>
  );
}

/** Platzhalter, der den Rest der Höhe füllt und den Button nach unten schiebt. */
export const Spacer = () => <div className={s.spacer} />;
