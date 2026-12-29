import { Icon } from '../../../components/Icon';
import { Tap } from '../../../components/Tap';
import type { OfferTypeData } from '../../../data/angebote/types';
import s from './OptionCard.module.css';

/** Auswahlkarte für die Anbieterart. Die gewählte Karte hat orangen Rahmen und Häkchen. */
export function OptionCard({ icon, title, text, selected = false, checkIcon, onSelect }: OfferTypeData & { selected?: boolean; checkIcon: string; onSelect: () => void }) {
  return (
    <Tap className={`${s.card} ${selected ? s.selected : ''}`} onClick={onSelect} checked={selected}>
      <div className={s.iconBox}>
        <span className={s.icon}><Icon name={icon} /></span>
      </div>
      <div className={s.texts}>
        <p className={s.title}>{title}</p>
        <p className={s.text}>{text}</p>
      </div>
      <span className={s.check} aria-hidden>{selected && <Icon name={checkIcon} />}</span>
    </Tap>
  );
}
