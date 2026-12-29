import { Icon } from '../../../components/Icon';
import type { InfoRowData } from '../../../data/vorschlag/types';
import { cx } from './cx';
import s from './InfoRow.module.css';

const iconSize = { done: 16, pending: 16, tile: 24, soft: 16 } as const;

/** Zeile mit Icon-Kachel links, Titel und optionaler Unterzeile. */
export function InfoRow({ tone, icon, title, sub }: InfoRowData) {
  const size = iconSize[tone];
  return (
    <div className={cx(s.row, (tone === 'done' || tone === 'pending') && s.center)}>
      <div className={cx(s.badge, s[tone])}>
        <span className={s.icon} style={{ width: size, height: size }}><Icon name={icon} /></span>
      </div>
      <div className={s.text}>
        <p className={cx(s.title, s[`${tone}Title`])}>{title}</p>
        {sub && <p className={cx(s.sub, tone === 'soft' && s.subSoft)}>{sub}</p>}
      </div>
    </div>
  );
}
