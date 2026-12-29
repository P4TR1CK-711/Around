import type { CSSProperties, ReactNode } from 'react';
import s from './Card.module.css';

const shadows = {
  cool: '0 4px 16px 0 #292e3d14',
  warm: '0 4px 16px 0 #33214014',
  ring: 'inset 0 0 0 1px var(--linie), 0 4px 16px 0 #292e3d14',
};

type Props = { pad: string | number; gap?: number; shadow: keyof typeof shadows; children: ReactNode };

/** Weiße Karte mit 18px Rundung und Schatten. */
export function Card({ pad, gap, shadow, children }: Props) {
  const style: CSSProperties = { padding: pad, gap, boxShadow: shadows[shadow] };
  return <div className={s.card} style={style}>{children}</div>;
}
