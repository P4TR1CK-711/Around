import { Icon } from '../../../components/Icon';
import { Tap } from '../../../components/Tap';
import s from './StepHeader.module.css';

type Props = {
  label: string;
  /** Ziel des Zurück-Knopfs; ohne `back` ist er in Figma nicht verlinkt. */
  back?: string;
  /** Statt des Ziels: einen Schritt innerhalb des Screens zurück */
  onBack?: () => void;
  /** Fortschrittsbalken: aktueller Schritt und Anzahl aller Schritte. */
  progress?: { current: number; total: number };
};

/** Kopf der Anbieter-Screens: Zurück-Knopf, Schrittbeschriftung und optional Fortschrittsbalken. */
export function StepHeader({ label, back, onBack, progress }: Props) {
  const icon = <span className={s.icon}><Icon name="chevl-33213f-22" /></span>;
  return (
    <>
      <div className={s.header}>
        {onBack ? <button type="button" className={s.back} aria-label="Zurück" onClick={onBack}>{icon}</button> : back ? <Tap className={s.back} label="Zurück" to={back}>{icon}</Tap> : <div className={s.back}>{icon}</div>}
        <p className={s.label}>{label}</p>
      </div>
      {progress && (
        <div className={s.progress}>
          {Array.from({ length: progress.total }, (_, i) => (
            <div key={i} className={`${s.bar} ${i < progress.current ? s.done : s.open}`} />
          ))}
        </div>
      )}
    </>
  );
}
