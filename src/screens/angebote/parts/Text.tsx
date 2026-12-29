import s from './Text.module.css';

/** Seitenüberschrift in Poppins. */
export function Heading({ size, children }: { size: 30 | 28 | 26 | 24; children: string }) {
  return <p className={`${s.heading} ${s[`h${size}`]}`}>{children}</p>;
}

/** Erklärtext unter der Überschrift. */
export function Lead({ size, children }: { size: 19 | 17 | 16 | 15; children: string }) {
  return <p className={`${s.lead} ${s[`l${size}`]}`}>{children}</p>;
}

/** Kleine graue Beschriftung über Feldern und Chip-Gruppen. */
export function Label({ children }: { children: string }) {
  return <p className={s.label}>{children}</p>;
}
