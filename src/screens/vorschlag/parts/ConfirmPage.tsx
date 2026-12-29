import type { ReactNode } from 'react';
import { Icon } from '../../../components/Icon';
import base from './base.module.css';
import { Confetti } from './Confetti';
import { cx } from './cx';
import { Deko } from './Deko';
import { Page, Spacer } from './Page';
import s from './ConfirmPage.module.css';

type Props = {
  bg: string;
  gap: number;
  /** Konfetti zeigen und um so viele px senkrecht verschieben */
  confetti?: number;
  deko: 'bunt' | 'orange';
  /** Inhalt über dem oberen Leerraum */
  top?: ReactNode;
  icon: { name: string; size: number; pad: number };
  title: string;
  titleSize: 26 | 28 | 30;
  text?: string;
  /** soft: grau 17px, strong: dunkel 19px */
  textTone?: 'soft' | 'strong';
  children?: ReactNode;
  /** Buttons am Ende */
  actions: ReactNode;
};

/** Gemeinsames Layout der Bestätigungs-Screens: Konfetti, großes rundes Icon, Titel, Text, Inhalt, Buttons. */
export function ConfirmPage({ bg, gap, confetti, deko, top, icon, title, titleSize, text, textTone = 'soft', children, actions }: Props) {
  return (
    <Page bg={bg} gap={gap} align="center">
      {confetti !== undefined && <Confetti shift={confetti} />}
      <Deko tone={deko} />
      {top}
      <Spacer />
      <div className={s.badge} style={{ padding: icon.pad }}>
        <span className={s.icon} style={{ width: icon.size, height: icon.size }}><Icon name={icon.name} /></span>
      </div>
      <p className={cx(base.line, s.title, s[`t${titleSize}`])}>{title}</p>
      {text && <p className={cx(base.line, s.text, textTone === 'strong' && s.strong)}>{text}</p>}
      {children}
      <Spacer />
      {actions}
    </Page>
  );
}
