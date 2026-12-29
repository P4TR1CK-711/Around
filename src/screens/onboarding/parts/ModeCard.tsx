import { Icon } from '../../../components/Icon';
import { Tap } from '../../../components/Tap';
import type { Mode } from '../../../data/onboarding/begleitung';
import s from './ModeCard.module.css';

/** Auswahlkarte "Profil anlegen" oder "Person einladen". */
export function ModeCard({ icon, title, text, selected, onSelect }: Mode & { selected: boolean; onSelect: () => void }) {
  return (
    <Tap className={`${s.card} ${selected ? s.selected : ''}`} onClick={onSelect} checked={selected}>
      <div className={s.iconBox}>
        <span className={s.icon}><Icon name={icon} /></span>
      </div>
      <div className={s.body}>
        <p className={s.title}>{title}</p>
        <p className={s.text}>{text}</p>
      </div>
      <span className={s.trailing} aria-hidden>{selected && <Icon name="check-b35f00-22" />}</span>
    </Tap>
  );
}
