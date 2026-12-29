import type { CSSProperties } from 'react';

type Props = { src: string; className?: string; fit?: 'cover' | 'contain'; style?: CSSProperties };

/** Bild als Hintergrund, damit Größe, Rundung und Ring vom Aufrufer per CSS kommen. */
export const Photo = ({ src, className, fit = 'cover', style }: Props) => (
  <div className={className} style={{ ...style, backgroundImage: `url("${src}")`, backgroundPosition: 'center', backgroundSize: fit, backgroundRepeat: 'no-repeat' }} />
);
