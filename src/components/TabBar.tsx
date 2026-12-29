import { formRoute } from '../screens/angebote/parts/offer';
import { useStore } from '../lib/store';
import { Icon } from './Icon';
import { Tap } from './Tap';
import s from './TabBar.module.css';

type Id = 'swipen' | 'erstellen' | 'aktivitaeten' | 'kontakte' | 'konto';
type Item = { id: Id; label: string; to: string; icon?: [normal: string, aktiv: string] };

const family: Item[] = [
  { id: 'swipen', label: 'Entdecken', to: '05-swipen' },
  { id: 'erstellen', label: 'Erstellen', to: 'c1-wer-bietet-an' },
  { id: 'aktivitaeten', label: 'Termine', to: '16-deine-naechsten-aktivitaeten' },
  { id: 'kontakte', label: 'Kontakte', to: '15-deine-kontakte' },
];

type Props = {
  active: Id;
  /** Welche Tabs in Figma verlinkt sind. */
  links?: 'others' | 'all' | 'none';
  /** Leiste für Anbieter statt für Familien. */
  provider?: boolean;
};

/** Figma-Komponente "Menüleiste" am unteren Rand. */
export function TabBar({ active, links = 'others', provider = false }: Props) {
  const { provider: anbieter, people, proposals } = useStore();
  const kind = anbieter?.kind;
  /** Vorschläge an mich, die noch auf Antwort warten */
  const neu = proposals.filter((p) => p.status === 'gesendet' && p.from && people.some((x) => x.id === p.personId && x.me)).length;
  const tabs: Item[] = provider
    ? [
        { id: 'aktivitaeten', label: 'Übersicht', to: '13-verein-uebersicht' },
        { id: 'erstellen', label: 'Erstellen', to: kind ? formRoute[kind] : 'c1-wer-bietet-an' },
        { id: 'konto', label: 'Konto', to: '24-mein-konto-lena', icon: ['user-6e6475-20', 'user-b35f00-20'] },
      ]
    : family;
  return (
    <nav className={s.bar}>
      {tabs.map(({ id, label, to, icon }) => {
        const on = id === active;
        const cls = `${s.tab} ${on ? s.active : ''}`;
        const body = (
          <>
            <span className={`${s.icon} ${icon ? s.small : ''}`}><Icon name={icon ? icon[on ? 1 : 0] : `tab-${id}${on ? '-aktiv' : ''}`} /></span>
            <span>{label}</span>
            {id === 'aktivitaeten' && !provider && neu > 0 && <span className={s.badge} aria-label={`${neu} neu`}>{neu}</span>}
          </>
        );
        return links === 'all' || (links === 'others' && !on)
          ? <Tap key={id} to={to} t="dissolve" className={cls}>{body}</Tap>
          : <div key={id} className={cls}>{body}</div>;
      })}
    </nav>
  );
}
