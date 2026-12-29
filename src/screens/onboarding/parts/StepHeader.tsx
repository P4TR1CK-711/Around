import { Icon } from '../../../components/Icon';
import { Tap } from '../../../components/Tap';
import s from './StepHeader.module.css';

type Props = { to: string; label: string };

/** Zurück-Button mit Beschriftung ("Schritt x von y" oder Titel des Schritts). */
export function StepHeader({ to, label }: Props) {
  return (
    <div className={s.header}>
      <Tap className={s.back} label="Zurück" to={to}>
        <span className={s.icon}><Icon name="chevl-33213f-22" /></span>
      </Tap>
      <p className={s.label}>{label}</p>
    </div>
  );
}

/** Fortschrittsbalken: `done` von `total` Segmenten sind gefüllt. */
export function ProgressBars({ total, done }: { total: number; done: number }) {
  return (
    <div className={s.progress}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className={i < done ? s.done : s.open} />
      ))}
    </div>
  );
}
