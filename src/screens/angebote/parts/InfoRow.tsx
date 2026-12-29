import { Icon } from '../../../components/Icon';
import type { InfoRowData } from '../../../data/angebote/types';
import s from './InfoRow.module.css';

/** Zeile mit Icon-Kachel, kleiner Beschriftung und Wert (z. B. Wann / Wo). */
export function InfoRow({ icon, label, text }: InfoRowData) {
  return (
    <div className={s.row}>
      <div className={s.iconBox}>
        <span className={s.icon}><Icon name={icon} /></span>
      </div>
      <div className={s.texts}>
        <p className={s.label}>{label}</p>
        <p className={s.text}>{text}</p>
      </div>
    </div>
  );
}
