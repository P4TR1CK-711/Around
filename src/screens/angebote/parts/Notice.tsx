import { Icon } from '../../../components/Icon';
import s from './Notice.module.css';

type Props = { icon: string; iconSize: number; tone: 'strong' | 'plain'; children: string };

/** Hinweis-Kasten in Orange-Hell mit Icon und Text. */
export function Notice({ icon, iconSize, tone, children }: Props) {
  return (
    <div className={s.box}>
      <div className={s.row}>
        <span className={s.icon} style={{ width: iconSize, height: iconSize }}><Icon name={icon} /></span>
        <p className={`${s.text} ${s[tone]}`}>{children}</p>
      </div>
    </div>
  );
}
