import { Icon } from '../../../components/Icon';
import type { FieldData } from '../../../data/angebote/types';
import { Label } from './Text';
import s from './TextField.module.css';

/** Beschriftetes Textfeld (statisch). `focus` zeichnet den orangen Rahmen. */
export function TextField({ label, value, icon, focus = false, placeholder = false }: FieldData) {
  return (
    <div className={s.field}>
      <Label>{label}</Label>
      <div className={`${s.input} ${focus ? s.focus : ''}`}>
        {icon && <span className={s.icon}><Icon name={icon} /></span>}
        <p className={`${s.value} ${placeholder ? s.placeholder : ''}`}>{value}</p>
      </div>
    </div>
  );
}
