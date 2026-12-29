// 05s Alle Angebote: suchen und filtern, für die gerade gewählte Person
import { scrolleZu, scrollStand } from '../../lib/scroll';
import { Sterne } from '../../components/Sterne';
import { bewertungFor } from '../../lib/bewertung';
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { TextInput } from '../../components/form/Fields';
import { Icon } from '../../components/Icon';
import { Tap } from '../../components/Tap';
import { categories, dateOf, kidsArten, poolFor, whenText, withKm, type Offer } from '../../lib/offers';
import { activePerson, firstName, update, useStore, type Person, type Proposal } from '../../lib/store';
import { useNav } from '../../nav';
import { isJob } from './accept';
import u from '../uebersicht/parts/ui.module.css';
import s from './Suchen.module.css';

export const routes = { '05s-suchen': Suchen };

const KEY = 'around-suche';
type Suche = { person: string; q: string; art: string; filter: string[]; y: number };

/** Kleinschreibung und Umlaute egal: „Fussball“, „fußball“, „Baecker“ und „Bäcker“ treffen. */
const norm = (t: string) => t.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/([aou])e/g, '$1');

const weekend = (o: Offer) => {
  const d = dateOf(o);
  return d ? [0, 6].includes(new Date(d + 'T00:00').getDay()) : /samstag|sonntag|wochenende/i.test(o.regular ?? '');
};

const filters: { id: string; label: string; test: (o: Offer, saved: string[]) => boolean }[] = [
  { id: 'frei', label: 'Kostenlos', test: (o) => /^(kostenlos|ehrenamt)/i.test(o.price) },
  { id: 'fahrt', label: 'Mit Fahrdienst', test: (o) => !!o.ride },
  { id: 'wochenende', label: 'Am Wochenende', test: weekend },
  { id: 'gut', label: 'Gut bewertet', test: (o) => (bewertungFor(o)?.schnitt ?? 0) >= 4.65 },
  { id: 'nah', label: 'In meiner Nähe', test: (o) => o.km <= 5 },
  { id: 'gemerkt', label: 'Gemerkt', test: (o, saved) => saved.includes(o.id) },
];

/** Hinweis, wenn es schon einen Vorschlag gibt. */
const marke = (p: Person, o: Offer, x?: Proposal) =>
  !x || x.status === 'abgesagt' ? '' : x.status !== 'zugesagt' ? 'Schon vorgeschlagen' : isJob(o) && (p.me || p.kids) ? 'Interesse gemeldet' : 'Angemeldet';

const load = (person: string): Suche => {
  const leer = { person, q: '', art: '', filter: [], y: 0 };
  try {
    const alt = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Suche | null;
    return alt?.person === person ? alt : leer;
  } catch {
    return leer;
  }
};

export default function Suchen() {
  const state = useStore();
  const { go } = useNav();
  const p = activePerson(state);
  const [suche, setSuche] = useState(() => load(p.id));
  const set = (patch: Partial<Suche>) => setSuche((alt) => {
    const neu = { ...alt, ...patch };
    sessionStorage.setItem(KEY, JSON.stringify(neu));
    return neu;
  });
  // Nach „Zurück“ wieder an die alte Stelle der Liste
  useEffect(() => {
    const t = setTimeout(() => scrolleZu(suche.y), 0);
    return () => clearTimeout(t);
  }, []);

  const arten = p.kids
    ? kidsArten.map((a) => ({ id: a.id as string, label: a.label, pool: poolFor(p, 'kinder', state, a.id) })).filter((a) => a.pool.length)
    : categories.filter((c) => c.id !== 'kinder').map((c) => ({ id: c.id as string, label: c.label, pool: poolFor(p, c.id, state) })).filter((a) => a.pool.length);
  const art = arten.find((a) => a.id === suche.art);
  const saved = state.saved[p.id] ?? [];
  const words = norm(suche.q).split(/\s+/).filter(Boolean);
  const treffer = (art ? art.pool : arten.flatMap((a) => a.pool)).filter((o) => {
    const text = norm([o.title, o.org, o.place, ...o.interests, o.hint].join(' '));
    return words.every((w) => text.includes(w)) && filters.every((f) => !suche.filter.includes(f.id) || f.test(o, saved));
  });
  const chips = filters.filter((f) => f.id !== 'nah' || p.ort?.trim());

  const show = (o: Offer) => {
    set({ y: scrollStand() });
    update({ offerId: o.id });
    go(o.own ? 'angebot-neu' : `angebot-${o.id}`);
  };
  const reset = () => set({ q: '', art: '', filter: [] });
  const chip = (label: string, on: boolean, pick: () => void) => (
    <button key={label} type="button" className={u.chip} aria-pressed={on} onClick={pick}>{label}</button>
  );

  return (
    <div className={u.root}>
      <Tap className={s.back} to="back" label="Zurück"><Icon name="chevl-33213f-22" /></Tap>
      <h1 className={u.titel}>Alle Angebote</h1>
      {!p.id ? (
        <Button kind="primary" to="05-swipen">Zuerst eine Person wählen</Button>
      ) : (
        <>
          <p className={u.text}>{p.me ? 'Für dich' : `Für ${firstName(p.name)}`}{p.ort ? `, im Umkreis von ${p.km} km` : ''}</p>
          <TextInput id="suche" label="Wonach suchst du?" value={suche.q} onChange={(q) => set({ q })} placeholder="Zum Beispiel Garten" />
          <div className={u.chips} role="group" aria-label="Art">
            {chip('Alle', !art, () => set({ art: '' }))}
            {arten.map((a) => chip(a.label, a === art, () => set({ art: a.id })))}
          </div>
          <div className={u.chips} role="group" aria-label="Filter">
            {chips.map((f) => {
              const on = suche.filter.includes(f.id);
              return chip(f.label, on, () => set({ filter: on ? suche.filter.filter((x) => x !== f.id) : [...suche.filter, f.id] }));
            })}
          </div>
          <p className={u.abschnitt} role="status">{treffer.length === 1 ? '1 Angebot' : `${treffer.length} Angebote`}</p>
          {treffer.length === 0 && (
            <div className={u.leer}>
              <p className={u.text}>Dazu haben wir gerade nichts gefunden.</p>
              <Button kind="primary" onClick={reset}>Filter zurücksetzen</Button>
            </div>
          )}
          {treffer.map((o) => {
            const m = marke(p, o, state.proposals.find((x) => x.personId === p.id && x.offerId === o.id));
            return (
              <button key={o.id} type="button" className={`${u.karte} ${s.treffer}`} onClick={() => show(o)}>
                <span className={u.foto} style={{ backgroundImage: `url("${o.photo}")` }} />
                <span className={u.spalte}>
                  <span className={u.name}>{o.title}</span>
                  <span className={u.info}>{whenText(o)}</span>
                  <span className={u.info}>{withKm(o.place, o)}</span>
                  <span className={s.preis}>{o.price}</span>
                  <Sterne offer={o} />
                  {m && <span className={`${u.tag} ${u.tagLila}`}>{m}</span>}
                  {saved.includes(o.id) && <span className={u.tag}>Gemerkt</span>}
                </span>
              </button>
            );
          })}
        </>
      )}
    </div>
  );
}
