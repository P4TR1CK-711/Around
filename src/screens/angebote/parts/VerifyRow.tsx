import { Icon } from '../../../components/Icon';
import type { VerificationStepData } from '../../../data/angebote/types';
import s from './VerifyRow.module.css';

/** Karte für einen Prüfschritt mit Statusplakette ("Geprüft" oder "In Prüfung"). */
export function VerifyRow({ icon, tone, title, text, status, statusLabel }: VerificationStepData) {
  return (
    <div className={s.card}>
      <div className={s.row}>
        <div className={`${s.iconBox} ${s[tone]}`}>
          <span className={s.icon}><Icon name={icon} /></span>
        </div>
        <div className={s.texts}>
          <p className={s.title}>{title}</p>
          <p className={s.text}>{text}</p>
        </div>
        <div className={`${s.status} ${s[status]}`}>
          <p className={s.statusText}>{statusLabel}</p>
        </div>
      </div>
    </div>
  );
}
