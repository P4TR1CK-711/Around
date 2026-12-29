import type { CSSProperties, ReactNode } from 'react';
import { cx } from './cx';
import s from './Page.module.css';

type Props = {
  bg: string;
  gap: number;
  /** CSS-Padding, Standard 60px 24px 34px 24px */
  pad?: string;
  align?: CSSProperties['alignItems'];
  /** mit abgerundeten Ecken und Schatten (Screens 07 bis 12) */
  framed?: boolean;
  children: ReactNode;
};

/** Phone-Rahmen 390 x 844 mit senkrechtem Auto-Layout. */
export function Page({ bg, gap, pad, align = 'flex-start', framed = true, children }: Props) {
  return (
    <div className={cx(s.root, framed && s.framed)} style={{ background: bg, gap, padding: pad, alignItems: align }}>
      {children}
    </div>
  );
}

/** Dehnbarer Leerraum, schiebt den Rest nach unten. */
export function Spacer({ children }: { children?: ReactNode }) {
  return <div className={s.spacer}>{children}</div>;
}
