import { Dashed } from '../../../components/Dashed';
import { Icon } from '../../../components/Icon';
import { Tap } from '../../../components/Tap';
import { ChipGroup } from './Chip';
import { Photo } from './Photo';
import s from './PersonCard.module.css';

type Props = { photo: string; name: string; contactIcon: string; contact: string; interests: string[]; tag?: string; selected: boolean; onSelect: () => void };

/** Karte für einen Menschen, für den man swipt; antippen wählt ihn aus. */
export function PersonCard({ photo, name, contactIcon, contact, interests, tag, selected, onSelect }: Props) {
  return (
    <Tap className={`${s.card} ${selected ? s.selected : ''}`} onClick={onSelect} checked={selected}>
      <div className={s.head}>
        <Photo src={photo} className={s.photo} />
        <div className={s.info}>
          <p className={s.name}>{name}</p>
          <div className={s.contact}>
            <span className={s.contactIcon}><Icon name={contactIcon} /></span>
            <p className={s.contactText}>{contact}</p>
          </div>
        </div>
        {tag && <span className={s.tag}>{tag}</span>}
      </div>
      {interests.length > 0 && <ChipGroup chips={interests.map((label) => ({ label }))} />}
    </Tap>
  );
}

/** Gestrichelte Kachel "Person hinzufügen". */
export function AddPerson({ icon, label, to }: { icon: string; label: string; to: string }) {
  return (
    <Tap className={s.add} to={to}>
      <Dashed color="#8c8293" width={1.5} radius={18} />
      <span className={s.addIcon}><Icon name={icon} /></span>
      <p className={s.addLabel}>{label}</p>
    </Tap>
  );
}
