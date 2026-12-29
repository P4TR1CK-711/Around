import type { ReactNode } from 'react';
import s from './Text.module.css';

/** Seitenüberschrift (Poppins). */
export const Title = ({ size = 28, children }: { size?: 26 | 28 | 30; children: ReactNode }) => (
  <p className={s[`title${size}`]}>{children}</p>
);

/** Erklärtext unter der Überschrift (Nunito Sans, grau). */
export const Lead = ({ size = 17, children }: { size?: 16 | 17; children: ReactNode }) => (
  <p className={s[`lead${size}`]}>{children}</p>
);

/** Zwischenüberschrift/Label über Feldern und Chip-Gruppen. */
export const Label = ({ children }: { children: ReactNode }) => <p className={s.label}>{children}</p>;
