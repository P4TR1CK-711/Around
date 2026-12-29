import { Icon } from '../../../components/Icon';
import { Tap } from '../../../components/Tap';
import type { PricePlanData } from '../../../data/angebote/types';
import s from './PriceRow.module.css';

/** Auswählbare Zeile eines Preisplans. Der gewählte Plan ist hervorgehoben; `badge` markiert den beliebtesten. */
export function PriceRow({ icon, title, text, price, unit, badge, selected, onSelect }: PricePlanData & { selected: boolean; onSelect: () => void }) {
  return (
    <Tap className={`${s.row} ${selected ? s.featured : ''}`} onClick={onSelect} checked={selected}>
      <div className={s.iconBox}>
        <span className={s.icon}><Icon name={icon} /></span>
      </div>
      <div className={s.texts}>
        <div className={s.titleRow}>
          <p className={s.title}>{title}</p>
          {badge && <div className={s.badge}><p className={s.badgeText}>{badge}</p></div>}
        </div>
        <p className={s.text}>{text}</p>
      </div>
      <div className={s.priceBox}>
        <p className={s.price}>{price}</p>
        <p className={s.unit}>{unit}</p>
      </div>
    </Tap>
  );
}
