// D3 Kalender
import { useState } from 'react';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { TabBar } from '../../components/TabBar';
import { longDate, today, whenText } from '../../lib/offers';
import { isInterest, statusShort } from '../../lib/status';
import { useStore } from '../../lib/store';
import { eindeutig, eintraege, farbe, label, type Eintrag } from './parts/daten';
import { useOeffnen } from './parts/oeffnen';
import { ViewSwitch } from './parts/ViewSwitch';
import s from './parts/ui.module.css';
import k from './Kalender.module.css';

export const routes = { 'd3-kalender': Kalender };

const wochentage = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const zwei = (n: number) => String(n).padStart(2, '0');

export default function Kalender() {
  const state = useStore();
  const { detail } = useOeffnen();
  const heute = today();
  const alle = eintraege(state).filter((e) => e.p.status !== 'abgesagt');
  const [filter, setFilter] = useState('');
  // Start beim nächsten Termin, sonst heute.
  const [tag, setTag] = useState(() => alle.find((e) => e.date && e.date >= heute)?.date ?? heute);

  const personen = state.people.filter((p) => alle.some((e) => e.person.id === p.id));
  const gewaehlt = personen.some((p) => p.id === filter) ? filter : '';
  const sichtbar = alle.filter((e) => !gewaehlt || e.person.id === gewaehlt);
  const regelmaessig = sichtbar.filter((e) => !e.date);
  const amTag = (d: string) => sichtbar.filter((e) => e.date === d);

  const monat = tag.slice(0, 7);
  const [jahr, m] = monat.split('-').map(Number);
  const leerVorne = (new Date(jahr, m - 1, 1).getDay() + 6) % 7;
  const tage = new Date(jahr, m, 0).getDate();
  // Beim Personenwechsel zum nächsten Termin dieser Person springen, wenn am gewählten Tag nichts ist.
  const waehlePerson = (id: string) => {
    setFilter(id);
    const eigene = alle.filter((e) => e.date && (!id || e.person.id === id));
    if (!eigene.some((e) => e.date === tag)) setTag((eigene.find((e) => e.date! >= heute) ?? eigene[0])?.date ?? tag);
  };
  const blaettern = (schritt: number) => {
    const d = new Date(jahr, m - 1 + schritt, 1);
    const neu = `${d.getFullYear()}-${zwei(d.getMonth() + 1)}`;
    const erster = sichtbar.find((e) => e.date?.startsWith(neu))?.date;
    setTag(erster ?? (heute.startsWith(neu) ? heute : `${neu}-01`));
  };

  const termin = (e: Eintrag) => (
    <button key={e.p.id} type="button" className={`${s.karte} ${k.termin}`} onClick={() => detail(e)}>
      <span className={k.balken} style={{ background: farbe(state, e.person.id) }} />
      <span className={s.spalte}>
        <span className={s.name}>{e.offer.title}</span>
        <span className={s.info}>{e.date ? (e.offer.time ? `${e.offer.time} Uhr` : 'Uhrzeit nach Absprache') : whenText(e.offer)}</span>
        <span className={s.info}>
          {e.person.demo ? label(e.person, 'Ich') : eindeutig(state, e.person, 'Ich')} · {e.p.status === 'zugesagt' && isInterest(e.p, e.person) ? 'Interesse gemeldet' : statusShort(e.p)}
        </span>
        {e.person.demo && <span className={`${s.tag} ${s.tagLila}`}>Beispiel</span>}
      </span>
    </button>
  );

  const liste = amTag(tag);
  return (
    <div className={s.root}>
      <Header />
      <h1 className={s.titel}>Deine Termine</h1>
      <ViewSwitch active="Kalender" />
      {personen.length > 1 && (
        <div className={s.chips} role="group" aria-label="Person">
          <button type="button" className={s.chip} aria-pressed={!gewaehlt} onClick={() => waehlePerson('')}>Alle</button>
          {personen.map((p) => (
            <button key={p.id} type="button" className={s.chip} aria-pressed={p.id === gewaehlt} onClick={() => waehlePerson(p.id)}>
              <span className={s.punkt} style={{ background: farbe(state, p.id) }} />
              {eindeutig(state, p, 'Ich')}
            </button>
          ))}
        </div>
      )}
      <div className={`${s.karte} ${k.monat}`}>
        <div className={k.kopf}>
          <button type="button" className={k.blaettern} onClick={() => blaettern(-1)} aria-label="Voriger Monat"><Icon name="chevl-6e6475-20" /></button>
          <p className={k.monatName} aria-live="polite">{new Date(jahr, m - 1, 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</p>
          <button type="button" className={k.blaettern} onClick={() => blaettern(1)} aria-label="Nächster Monat"><Icon name="chevr-6e6475-20" /></button>
        </div>
        <div className={k.raster}>
          {wochentage.map((w) => <span key={w} className={k.wochentag}>{w}</span>)}
          {Array.from({ length: leerVorne }, (_, i) => <span key={`leer${i}`} />)}
          {Array.from({ length: tage }, (_, i) => {
            const d = `${monat}-${zwei(i + 1)}`;
            const termine = amTag(d);
            const ids = [...new Set(termine.map((e) => e.person.id))];
            return (
              <button
                key={d}
                type="button"
                className={`${k.tag} ${d === heute ? k.heute : ''}`}
                aria-pressed={d === tag}
                aria-current={d === heute ? 'date' : undefined}
                aria-label={`${longDate(d)}${termine.length ? `, ${termine.length} ${termine.length === 1 ? 'Termin' : 'Termine'}` : ''}`}
                onClick={() => setTag(d)}
              >
                {i + 1}
                <span className={k.punkte}>
                  {ids.slice(0, 3).map((id) => <span key={id} className={k.punkt} style={{ background: farbe(state, id) }} />)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <h2 className={s.abschnitt}>{longDate(tag)}</h2>
      {liste.length ? liste.map(termin) : <p className={s.text}>Keine Termine an diesem Tag</p>}
      {regelmaessig.length > 0 && (
        <>
          <h2 className={s.abschnitt}>Regelmäßig</h2>
          {regelmaessig.map(termin)}
        </>
      )}
      <TabBar active="aktivitaeten" links="all" />
    </div>
  );
}
