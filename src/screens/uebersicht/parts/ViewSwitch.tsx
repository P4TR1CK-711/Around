import { useNav } from '../../../nav';
import s from './ui.module.css';

const views = [
  { label: 'Liste', to: '16-deine-naechsten-aktivitaeten' },
  { label: 'Kalender', to: 'd3-kalender' },
];

/** Umschalter zwischen Liste (16) und Kalender (d3). */
export function ViewSwitch({ active }: { active: 'Liste' | 'Kalender' }) {
  const { go } = useNav();
  return (
    <div className={s.switch} role="group" aria-label="Ansicht">
      {views.map((v) => (
        <button key={v.label} type="button" aria-pressed={v.label === active} className={s.segment} onClick={() => v.label !== active && go(v.to, 'none')}>
          {v.label}
        </button>
      ))}
    </div>
  );
}
