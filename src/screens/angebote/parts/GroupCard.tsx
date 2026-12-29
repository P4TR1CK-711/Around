import type { ReactNode } from 'react';
import { Icon } from '../../../components/Icon';
import s from './GroupCard.module.css';

/** Weiße Karte mit Icon-Titel und beliebigem Inhalt (Chips, Umschalter). */
export function GroupCard({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <div className={s.card}>
      <div className={s.head}>
        <span className={s.icon}><Icon name={icon} /></span>
        <p className={s.title}>{title}</p>
      </div>
      {children}
    </div>
  );
}
