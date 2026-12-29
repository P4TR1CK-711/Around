import { Icon } from './Icon';
import { Logo } from './Logo';
import { Tap } from './Tap';
import s from './Header.module.css';

/** Kopfzeile: Logo links (direkt auf dem Hintergrund), Profil rechts. `tone` passt das Logo an farbige Kopfzonen an. */
export function Header({ tone = 'farbig' }: { linked?: boolean; tone?: 'farbig' | 'hell' | 'dunkel' }) {
  return (
    <div className={s.header}>
      <Logo tone={tone} />
      <Tap to="24-mein-konto-lena" t="none" label="Mein Konto" className={`${s.profil} ${tone === 'farbig' ? '' : s.aufFarbe}`}><Icon name="user-33213f-24" /></Tap>
    </div>
  );
}
