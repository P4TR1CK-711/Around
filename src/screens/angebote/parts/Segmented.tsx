import { useState } from 'react';
import type { OptionData } from '../../../data/angebote/types';
import s from './Segmented.module.css';

/** Umschalter mit genau einer aktiven Option (Start: die Option mit `on`). */
export function Segmented({ options }: { options: OptionData[] }) {
  const [active, setActive] = useState(Math.max(0, options.findIndex((o) => o.on)));
  return (
    <div className={s.group} role="radiogroup">
      {options.map((o, i) => (
        <div key={o.label} role="radio" aria-checked={i === active} className={`${s.option} ${i === active ? s.on : ''}`} onClick={() => setActive(i)}>
          <p className={s.text}>{o.label}</p>
        </div>
      ))}
    </div>
  );
}
