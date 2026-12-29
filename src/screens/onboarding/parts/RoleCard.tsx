import { Icon } from '../../../components/Icon';
import { Tap } from '../../../components/Tap';
import type { Role } from '../../../data/onboarding/rolle';
import s from './RoleCard.module.css';

/** Auswahlkarte für eine Rolle (für mich selbst, Angehörige, Anbieter). Ohne Foto, mit Icon-Kachel. */
export function RoleCard({ icon, title, text, selected, onSelect }: Role & { selected: boolean; onSelect: () => void }) {
  return (
    <Tap className={`${s.card} ${selected ? s.selected : ''}`} onClick={onSelect} checked={selected}>
      <div className={`${s.tile} ${selected ? s.tileOn : ''}`}>
        <span className={s.icon}>
          <Icon name={icon} />
        </span>
      </div>
      <div className={s.body}>
        <p className={s.title}>{title}</p>
        <p className={s.text}>{text}</p>
      </div>
      <div className={`${s.check} ${selected ? '' : s.checkOff}`} aria-hidden>
        <span className={s.checkIcon}>{selected && <Icon name="check-white-16" />}</span>
      </div>
    </Tap>
  );
}
