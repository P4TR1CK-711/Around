// 18 Ansicht des Benutzers: Rückblick
import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { TabBar } from '../../components/TabBar';
import { photoOf } from '../../lib/live';
import type { Offer } from '../../lib/offers';
import { displayName, genitive, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import base from './parts/base.module.css';
import { Card } from './parts/Card';
import { cx } from './parts/cx';
import { Deko } from './parts/Deko';
import { NoProposal } from './parts/NoProposal';
import { Page, Spacer } from './parts/Page';
import { Photo } from './parts/Photo';
import { useProposal } from './parts/useProposal';
import { swipeFor } from './parts/view';
import s from './Rueckblick.module.css';

export const routes = { '18-lena-rueckblick': Rueckblick };

/** Nächster Schritt, wenn es gefallen hat: passend zur Art des Angebots. */
const nextFor = (name: string, o: Offer, me: boolean) =>
  ({
    verein: `Frag bei ${o.org} nach einem Probetraining oder Schnuppermonat. Eine Mitgliedschaft ist kein Muss.`,
    job: `${me ? 'Du kannst' : `${name} kann`} mit ${o.org} regelmäßige Zeiten absprechen.`,
    ehrenamt: `${o.org} freut sich, wenn ${me ? 'du wieder mithilfst' : `${name} wieder mithilft`}. Ein fester Tag ist kein Muss.`,
    aktivitaet: `Beim nächsten Termin wieder dabei sein? Frag bei ${o.org} nach.`,
    kinder: `Beim nächsten Termin wieder dabei sein? Frag bei ${o.org} nach.`,
  })[o.category];

export default function Rueckblick() {
  const { go } = useNav();
  const { proposals } = useStore();
  const c = useProposal();
  if (!c) return <NoProposal />;
  const { p, person, offer } = c;
  const me = !!person.me;
  const name = me ? 'dich' : displayName(person);
  const mine = proposals.filter((x) => x.personId === person.id);
  const stats = [
    { value: mine.length, label: 'Vorschläge' },
    { value: mine.filter((x) => x.status === 'zugesagt' || x.status === 'vorbei').length, label: 'Zusagen' },
    { value: mine.filter((x) => x.status === 'vorbei').length, label: 'Erlebt' },
  ];
  for (const st of stats) if (st.value === 1) st.label = { Vorschläge: 'Vorschlag', Zusagen: 'Zusage' }[st.label] ?? st.label;
  const v =
    p.rating === 'Super'
      ? { title: me ? 'Das hat dir gefallen' : `Das hat ${name} gefallen`, fit: 'sehr gut', text: p.again ? `${me ? 'Du möchtest' : `${name} möchte`} wieder hin.\nÄhnliche Angebote folgen.` : 'Ähnliche Angebote folgen.', next: nextFor(name, offer, me) }
      : p.rating === 'Ganz okay'
        ? { title: `Für ${name} war es okay`, fit: 'mittel', text: p.again ? `${me ? 'Du würdest' : `${name} würde`} nochmal hingehen.` : 'Vielleicht passt etwas anderes besser.', next: 'Überleg kurz, was gefehlt hat. Ein zweiter Versuch oder etwas Ähnliches kann sich lohnen.' }
        : p.rating === 'Nicht meins'
          ? { title: `Das war nichts für ${name}`, fit: 'gering', text: 'Gut zu wissen. Die nächste Idee darf ganz anders sein.', next: 'Probier etwas aus einem anderen Bereich aus.' }
          : { title: `Rückblick für ${name}`, fit: 'noch offen', text: `${me ? 'Du hast' : `${name} hat`} noch nichts zurückgemeldet.`, next: 'Nach dem Termin fragen wir nach, wie es war.' };
  return (
    <Page bg="var(--hintergrund)" gap={12} pad="calc(54px - var(--rand, 0px)) 24px 100px 24px" framed={false}>
      <Deko tone="bunt" size="b" />
      <Header />
      <p className={cx(base.line, s.title)}>{v.title}</p>
      <Card pad={12} gap={10} shadow="warm">
        <div className={s.activity}>
          <Photo src={offer.photo} className={s.activityPhoto} />
          <div className={s.activityText}>
            <p className={cx(base.line, s.activityName)}>{offer.title}</p>
            <div className={s.verdict}>
              <Photo src={photoOf(person)} className={s.avatar} />
              <p className={cx(base.fill, s.verdictText)}>
                {p.rating ? `„${p.rating}“${p.again ? ' · gerne wieder' : ''}${p.stars ? ` · ${p.stars} von 5 Sternen` : ''}` : 'Noch keine Rückmeldung'}
              </p>
            </div>
          </div>
        </div>
      </Card>
      <Card pad={16} gap={10} shadow="warm">
        <p className={cx(base.line, s.monthLabel)}>{me ? 'Dein' : genitive(name)} Stand</p>
        <div className={s.stats}>
          {stats.map((st) => (
            <div key={st.label} className={s.stat}>
              <p className={cx(base.nowrap, s.statValue)}>{st.value}</p>
              <p className={cx(base.nowrap, s.statLabel)}>{st.label}</p>
            </div>
          ))}
        </div>
      </Card>
      <div className={s.next}>
        <p className={cx(base.line, s.nextTitle)}>Nächster Schritt</p>
        <p className={cx(base.line, s.nextText)}>{v.next}</p>
      </div>
      <Spacer>
        <p className={s.fit}>Passung für {name}: {v.fit}</p>
        <p className={s.fitText}>{v.text}</p>
      </Spacer>
      <Button kind="primary" className={base.stretch} to="05-swipen" onClick={() => swipeFor(person, go)}>Neue Vorschläge für {name}</Button>
      <TabBar active="aktivitaeten" links="all" />
    </Page>
  );
}
