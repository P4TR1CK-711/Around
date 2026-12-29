import type { CSSProperties, ReactNode } from 'react';
import { Button } from '../../../components/Button';
import type { ActionData } from '../../../data/angebote/types';
import s from './ScreenFrame.module.css';

type Props = { gap: number; top?: number; phone?: boolean; children: ReactNode };

/** Bildschirmrahmen mit den zwei Deko-Kreisen (lila oben rechts, orange unten links). */
export function ScreenFrame({ gap, top = 60, phone = false, children }: Props) {
  const vars = { '--gap': `${gap}px`, '--top': `${top}px` } as CSSProperties;
  return (
    <div className={`${s.root} ${phone ? s.phone : ''}`} style={vars}>
      <div className={s.circleLila} />
      <div className={s.circleOrange} />
      {children}
    </div>
  );
}

/** Flexibler Abstand, der den Fuß nach unten drückt. */
export function Spacer() {
  return <div className={s.spacer} />;
}

/** Abstand plus ein oder mehrere Buttons am unteren Rand. */
export function ScreenFooter({ actions }: { actions: ActionData[] }) {
  return (
    <>
      <Spacer />
      {actions.map((a) => (
        <Button key={a.label} kind={a.kind} className={s.stretch} to={a.to}>{a.label}</Button>
      ))}
    </>
  );
}
