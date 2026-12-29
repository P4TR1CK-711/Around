import type { ReactNode } from 'react';
import { avatar } from '../../lib/live';
import { Icon } from '../Icon';
import { toast } from '../Toast';
import { pickPhoto } from './Fields';
import s from './PhotoField.module.css';

/** Rundes Profilfoto mit „Foto hinzufügen / ändern / entfernen“. Ohne Foto stehen die Anfangsbuchstaben da. */
export function PhotoField({ photo, name, onChange, children }: { photo: string; name: string; onChange: (photo: string) => void; children: ReactNode }) {
  return (
    <div className={s.row}>
      <span className={s.avatar} style={{ backgroundImage: `url("${photo || avatar(name.trim() || '+', '#fff1e0', '#a35500')}")` }} />
      <div className={s.text}>
        {children}
        <div className={s.buttons}>
          <button type="button" className={s.pick} onClick={() => pickPhoto((url) => { onChange(url); toast('Foto übernommen.'); }, toast, { shape: 'rund' })}>
            <span className={s.icon}><Icon name="camera-b35f00-16" /></span>
            {photo ? 'Foto ändern' : 'Foto hinzufügen'}
          </button>
          {photo && <button type="button" className={s.remove} onClick={() => { onChange(''); toast('Foto entfernt.'); }}>Foto entfernen</button>}
        </div>
      </div>
    </div>
  );
}
