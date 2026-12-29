import { useState } from 'react';
import { Dashed } from '../../../components/Dashed';
import { Icon } from '../../../components/Icon';
import { pickPhoto } from '../../../components/form/Fields';
import { toast } from '../../../components/Toast';
import type { Draft } from '../../../lib/store';
import { gallery, galleryChoice } from './gallery';
import s from './PhotoPicker.module.css';

type Props = {
  info: Pick<Draft, 'kind' | 'category' | 'audience' | 'minAge'>;
  title: string;
  photos: string[];
  onPhotos: (p: string[]) => void;
  /** Selbst gewähltes Bild; sonst gilt der Vorschlag zum Titel */
  picked?: string;
  onPick: (id: string) => void;
};
const MAX = 3;

/** Eigene Fotos oder, solange es keines gibt, ein Bild aus der Auswahl. */
export function PhotoPicker({ info, title, photos, onPhotos, picked, onPick }: Props) {
  const [more, setMore] = useState(false);
  const chosen = galleryChoice(info, title, picked);
  const choose = (i: number) => pickPhoto((url) => onPhotos(Object.assign([...photos], { [i]: url })), toast);
  return (
    <div className={s.root}>
      {!photos.length && (
        <>
          <p className={s.label} id="bildwahl">Wähle ein Bild</p>
          <div className={s.grid} role="radiogroup" aria-labelledby="bildwahl">
            {gallery(info, title, picked, more).map((g) => (
              <button key={g.id} type="button" role="radio" aria-checked={g.id === chosen} aria-label={`Bild: ${g.label}`} className={s.pick} style={{ backgroundImage: `url("${g.url}")` }} onClick={() => onPick(g.id)}>
                {g.id === chosen && <span className={s.check} aria-hidden>✓</span>}
              </button>
            ))}
          </div>
          <button type="button" className={s.more} aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Weniger Bilder zeigen' : 'Mehr Bilder zeigen'}</button>
        </>
      )}
      {photos.map((p, i) => (
        <figure key={i} className={s.own}>
          <img className={s.big} src={p} alt={`Dein Foto ${i + 1}`} />
          <figcaption className={s.label}>{i === 0 ? 'Dieses Foto steht auf der Karte.' : `Foto ${i + 1}`}</figcaption>
          <div className={s.actions}>
            <button type="button" className={s.action} onClick={() => choose(i)} aria-label={`Foto ${i + 1} ersetzen`}>Anderes Foto</button>
            <button type="button" className={s.action} onClick={() => onPhotos(photos.filter((_, j) => j !== i))} aria-label={`Foto ${i + 1} entfernen`}>Entfernen</button>
          </div>
        </figure>
      ))}
      {photos.length < MAX && (
        <button type="button" className={s.add} onClick={() => choose(photos.length)}>
          <Dashed color="var(--orange)" width={1.5} radius={12} />
          <span className={s.addIcon}><Icon name="plus-b35f00-20-2" /></span>
          <span className={s.addLabel}>{photos.length ? 'Noch ein Foto' : 'Eigenes Foto hinzufügen'}</span>
        </button>
      )}
    </div>
  );
}
