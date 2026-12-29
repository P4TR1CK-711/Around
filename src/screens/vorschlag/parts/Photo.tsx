import type { ReactNode } from 'react';

type Props = { src: string; className?: string; fit?: 'cover' | 'contain'; children?: ReactNode };

/** Fläche mit Hintergrundbild; Größe und Rundung kommen über `className`. */
export function Photo({ src, className, fit = 'cover', children }: Props) {
  return <div className={className} style={{ background: `url("${src}") center / ${fit} no-repeat` }}>{children}</div>;
}
