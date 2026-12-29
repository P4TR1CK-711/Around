import type { ReactNode } from 'react';
import { Icon } from '../../../components/Icon';
import { cx } from './cx';
import s from './Note.module.css';

type Props = { icon?: { name: string; size: number }; large?: boolean; children: ReactNode };

/** Orange Hinweiskasten; mit Icon als Zeile, sonst als Textspalte. */
export function Note({ icon, large, children }: Props) {
  if (!icon) return <div className={cx(s.note, s.column)}>{children}</div>;
  return (
    <div className={cx(s.note, s.row)}>
      <span className={s.icon} style={{ width: icon.size, height: icon.size }}><Icon name={icon.name} /></span>
      <p className={cx(s.text, large && s.large)}>{children}</p>
    </div>
  );
}
