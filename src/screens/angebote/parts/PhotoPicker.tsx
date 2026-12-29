import { Dashed } from '../../../components/Dashed';
import { Icon } from '../../../components/Icon';
import { pickPhoto } from '../../../components/form/Fields';
import { toast } from '../../../components/Toast';
import type { Audience, ProviderKind } from '../../../lib/store';
import { gallery, galleryChoice } from './gallery';
import s from './PhotoPicker.module.css';

type Props = {
  kind: ProviderKind;
  title: string;
  photos: string[];
  onPhotos: (p: string[]) => void;
  /** Selbst gewähltes Bild; sonst gilt der Vorschlag zum Titel */
  picked?: string;
  onPick: (id: string) => void;
  audience?: Audience;
  max?: number;
};

/** Eigene Fotos oder, solange es keines gibt, ein Bild aus der Auswahl. */
export function PhotoPicker({ kind, title, photos, onPhotos, picked, onPick, audience, max = 1 }: Props) {
  const chosen = galleryChoice(kind, title, audience, picked);
  return (
    <div className={s.root}>
      {!photos.length && (
        <>
          <p className={s.label} id="bildwahl">Wähle ein Bild</p>
          <div className={s.grid} role="radiogroup" aria-labelledby="bildwahl">
            {gallery(kind, audience).map((g) => (
              <button key={g.id} type="button" role="radio" aria-checked={g.id === chosen} aria-label={`Bild: ${g.label}`} className={s.pick} style={{ backgroundImage: `url("${g.url}")` }} onClick={() => onPick(g.id)}>
                {g.id === chosen && <span className={s.check} aria-hidden>✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
      <div className={s.photos}>
        {photos.map((p, i) => (
          <button key={i} type="button" className={s.photo} style={{ backgroundImage: `url("${p}")` }} onClick={() => onPhotos(photos.filter((_, j) => j !== i))} aria-label={`Foto ${i + 1} entfernen`}>
            <span className={s.remove} aria-hidden>×</span>
          </button>
        ))}
        {photos.length < max && (
          <button type="button" className={s.add} onClick={() => pickPhoto((url) => onPhotos([...photos, url]), toast)}>
            <Dashed color="var(--orange)" width={1.5} radius={12} />
            <span className={s.addIcon}><Icon name="plus-b35f00-20-2" /></span>
            <span className={s.addLabel}>{photos.length ? 'Noch ein Foto' : 'Eigenes Foto hinzufügen'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
