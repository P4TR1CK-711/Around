import { Icon } from '../../../components/Icon';
import type { ChipItem } from '../../../data/onboarding/chips';
import s from './Chip.module.css';

type Props = ChipItem & { dense?: boolean };

/** Auswahl-Chip. Ausgewählt: orange umrandet, optional mit Haken. */
export function Chip({ label, selected, check, dense }: Props) {
  return (
    <div className={`${s.chip} ${selected ? s.selected : s.plain} ${dense ? s.dense : ''}`}>
      {check && <span className={s.check}><Icon name="check-b35f00-16" /></span>}
      <p className={s.label}>{label}</p>
    </div>
  );
}

/** Umbrechende Reihe aus Chips. */
export const ChipGroup = ({ chips, dense }: { chips: ChipItem[]; dense?: boolean }) => (
  <div className={s.group}>
    {chips.map((c) => <Chip key={c.label} {...c} dense={dense} />)}
  </div>
);
