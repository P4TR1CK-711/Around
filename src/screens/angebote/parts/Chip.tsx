import { Icon } from '../../../components/Icon';
import type { ChipData } from '../../../data/angebote/types';
import s from './Chip.module.css';

/** Auswahl-Chip: `on` = aktiv (orange), sonst weiß. Optional mit Icon. */
export function Chip({ label, on = false, icon, size = 'md' }: ChipData & { size?: 'md' | 'sm' }) {
  return (
    <div className={`${s.chip} ${s[size]} ${on ? s.on : s.off}`}>
      {icon && <span className={s.icon}><Icon name={icon} /></span>}
      <p className={s.text}>{label}</p>
    </div>
  );
}

/** Umbrechende Reihe von Chips. */
export function ChipGroup({ chips }: { chips: ChipData[] }) {
  return (
    <div className={s.chips}>
      {chips.map((c) => <Chip key={c.label} {...c} />)}
    </div>
  );
}
