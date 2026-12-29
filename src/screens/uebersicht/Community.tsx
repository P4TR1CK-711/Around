// D1 Für wen suchst du aus?
import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { TabBar } from '../../components/TabBar';
import { photoOf, userPhoto } from '../../lib/live';
import { demoVisible, setDemo, update, useStore, userName, type Person } from '../../lib/store';
import { useNav } from '../../nav';
import { eintraege, gruppe, label, waehle } from './parts/daten';
import { Deko } from './parts/Deko';
import s from './parts/ui.module.css';

export const routes = { 'd1-deine-community': Community };

export default function Community() {
  const state = useStore();
  const { go } = useNav();
  const alle = eintraege(state);

  const info = (p: Person) => {
    if (p.me) return 'Angebote für dich selbst';
    if (p.kids) return 'Du entscheidest. Nur geprüfte Anbieter';
    return [p.ort, `Vorschlag per ${p.channel}`].filter(Boolean).join(' · ');
  };

  return (
    <div className={s.root}>
      <Deko />
      <Header />
      <h1 className={s.titel}>Für wen suchst du aus?</h1>
      {state.people.length > 0 ? (
        <p className={s.text}>Tippe auf eine Person, um Vorschläge für sie anzusehen.</p>
      ) : (
        <div className={s.leer}>
          <p className={s.text}>Noch niemand da. Lege die erste Person an oder lade sie ein.</p>
          <Button kind="primary" to="a5-wen-unterstuetzt-du">Person hinzufügen</Button>
        </div>
      )}
      {state.people.map((p) => {
        const eigene = alle.filter((e) => e.person.id === p.id);
        const offen = eigene.filter((e) => gruppe(e.p) === 'offen').length;
        const ja = eigene.filter((e) => gruppe(e.p) === 'zugesagt').length;
        const aktiv = p.id === state.activeId;
        return (
          <button key={p.id} type="button" aria-current={aktiv || undefined} className={`${s.karte} ${s.kopf} ${s.person} ${aktiv ? s.gewaehlt : ''}`} onClick={() => { update((st) => waehle(st, p)); go('05-swipen'); }}>
            <span className={`${s.foto} ${s.rund}`} style={{ backgroundImage: `url("${p.me ? p.photo || userPhoto() : photoOf(p)}")` }} />
            <span className={s.spalte}>
              <span className={s.name}>{p.me ? `${label(p)} (${userName(state)})` : label(p)}{p.age ? `, ${p.age}` : ''}</span>
              <span className={s.info}>{info(p)}</span>
              <span className={s.marken}>
                <span className={s.tag}>{eigene.length ? `${offen} offen / ${ja} zugesagt` : 'Neu'}</span>
                {p.demo && <span className={`${s.tag} ${s.tagLila}`}>Beispiel</span>}
                {aktiv && <span className={`${s.tag} ${s.tagLila}`}>Ausgewählt</span>}
              </span>
            </span>
            <span className={s.pfeil}><Icon name="chevr-f98e19-22" /></span>
          </button>
        );
      })}
      {state.people.length > 0 && (
        <button type="button" className={s.hinzufuegen} onClick={() => go('a5-wen-unterstuetzt-du')}>
          <span className={s.plus}><Icon name="plus-f98e19-20" /></span>
          Person hinzufügen oder einladen
        </button>
      )}
      {state.role !== 'selbst' && (
        <button type="button" className={s.link} onClick={() => setDemo(!demoVisible(state))}>
          Beispielpersonen {demoVisible(state) ? 'ausblenden' : 'zeigen'}
        </button>
      )}
      <TabBar active="kontakte" links="all" />
    </div>
  );
}
