import { Icon } from '../../../components/Icon';
import { Tap } from '../../../components/Tap';
import base from './base.module.css';
import { cx } from './cx';
import s from './BackBar.module.css';

/** Runder Zurück-Knopf mit Beschriftung. */
export function BackBar({ label, shadow = 'cool' }: { label: string; shadow?: 'cool' | 'warm' }) {
  return (
    <div className={s.bar}>
      <Tap className={cx(s.back, shadow === 'warm' && s.warm)} to="back" label="Zurück">
        <span className={s.icon}><Icon name="chevl-33213f-22" /></span>
      </Tap>
      <p className={cx(base.fill, s.label)}>{label}</p>
    </div>
  );
}
