// 15 Deine Kontakte
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { TabBar } from '../../components/TabBar';
import { toast } from '../../components/Toast';
import { whenText } from '../../lib/offers';
import { photoOf } from '../../lib/live';
import { isPast, statusShort } from '../../lib/status';
import { demoVisible, displayName, removePerson, setDemo, update, useStore, type Person } from '../../lib/store';
import { parsePhone } from '../../lib/validate';
import { useNav } from '../../nav';
import { editPerson } from '../onboarding/flow';
import { isJob } from '../swipen/accept';
import { eintraege, waehle } from './parts/daten';
import { useOeffnen } from './parts/oeffnen';
import s from './parts/ui.module.css';

export const routes = { '15-deine-kontakte': Kontakte };

const einladung: Record<Person['status'], string> = { entwurf: 'Noch nicht gefragt', eingeladen: 'Einladung läuft', dabei: 'Ist dabei', abgelehnt: 'Hat abgelehnt' };

export default function Kontakte() {
  const state = useStore();
  const { go } = useNav();
  const { detail } = useOeffnen();
  const [offen, setOffen] = useState(state.activeId);
  const [frage, setFrage] = useState('');
  const alle = eintraege(state);
  // Eigene Kontakte vor den Beispielen.
  const personen = state.people.filter((p) => !p.me).sort((a, b) => Number(!!a.demo) - Number(!!b.demo));

  const mit = (p: Person, slug: string) => {
    update((st) => waehle(st, p));
    go(slug);
  };

  return (
    <div className={s.root}>
      <Header />
      <h1 className={s.titel}>Deine Kontakte</h1>
      {personen.length === 0 && (
        <div className={s.leer}>
          <p className={s.text}>Noch keine Kontakte.</p>
          <Button kind="primary" to="a5-wen-unterstuetzt-du">Person hinzufügen</Button>
        </div>
      )}
      {personen.map((p) => {
        const auf = p.id === offen;
        const eigene = alle.filter((e) => e.person.id === p.id);
        const naechste = eigene.find((e) => e.date && !isPast(e.date) && e.p.status === 'zugesagt') ?? eigene.find((e) => !e.date && e.p.status === 'zugesagt' && !(p.kids && isJob(e.offer)));
        const letzte = [...eigene].sort((a, b) => b.p.at.localeCompare(a.p.at)).slice(0, 3);
        const tel = parsePhone(p.phone, p.cc);
        return (
          <article key={p.id} className={`${s.karte} ${auf ? s.gewaehlt : ''}`}>
            <button type="button" className={s.kopf} aria-expanded={auf} aria-controls={`kontakt-${p.id}`} onClick={() => { setOffen(auf ? '' : p.id); setFrage(''); }}>
              <span className={`${s.foto} ${s.rund}`} style={{ backgroundImage: `url("${photoOf(p)}")` }} />
              <span className={s.spalte}>
                <span className={s.name}>{displayName(p)}{p.age ? `, ${p.age}` : ''}</span>
                <span className={s.info}>{p.kids ? 'Dein Kind · Du entscheidest' : p.status === 'dabei' ? `${p.relation} · per ${p.channel}` : einladung[p.status]}</span>
                {p.demo && <span className={`${s.tag} ${s.tagLila}`}>Beispiel</span>}
              </span>
              <span className={s.pfeil}><Icon name={auf ? 'chevu-6e6475-22' : 'chevd-6e6475-22'} /></span>
            </button>
            {auf && (
              <div id={`kontakt-${p.id}`} className={s.karte} style={{ padding: 0, boxShadow: 'none' }}>
                <dl className={s.fakten}>
                  <dt>Beziehung</dt><dd>{p.relation}</dd>
                  <dt>Ort</dt><dd>{p.ort || 'Nicht angegeben'}</dd>
                  {p.kids && <><dt>Deine Nummer</dt><dd>{tel.ok ? tel.pretty : 'Nicht angegeben'}</dd></>}
                  {!p.kids && <><dt>Kontaktweg</dt><dd>{p.channel}</dd>
                  <dt>Nummer</dt>
                  <dd>{tel.ok ? <a className={s.tel} href={`tel:${tel.e164}`}>{tel.pretty}</a> : 'Keine Nummer hinterlegt'}</dd>
                  <dt>Status</dt><dd>{einladung[p.status]}</dd></>}
                </dl>
                {p.status === 'eingeladen' && (
                  <div className={s.aktionen}>
                    <button type="button" className={s.aktion} onClick={() => mit(p, 'a7b-einladung-gesendet')}>Einladung ansehen</button>
                  </div>
                )}
                <p className={s.status}>{naechste ? `Nächste Aktivität: ${whenText(naechste.offer, naechste.p.date)}` : 'Noch nichts fest zugesagt'}</p>
                {letzte.length > 0 && <h2 className={s.abschnitt}>{p.kids ? 'Letzte Anmeldungen' : 'Letzte Vorschläge'}</h2>}
                {letzte.map((e) => (
                  <button key={e.p.id} type="button" className={s.kopf} onClick={() => detail(e)}>
                    <span className={`${s.foto} ${s.rund}`} style={{ backgroundImage: `url("${e.offer.photo}")` }} />
                    <span className={s.spalte}>
                      <span className={s.name}>{e.offer.title}</span>
                      <span className={s.info}>{p.kids && e.p.status === 'zugesagt' && isJob(e.offer) ? 'Interesse gemeldet' : statusShort(e.p)} · {whenText(e.offer, e.p.date)}</span>
                    </span>
                  </button>
                ))}
                <div className={s.aktionen}>
                  <button type="button" className={s.haupt} onClick={() => mit(p, '05-swipen')}>Vorschläge für {displayName(p)} ansehen</button>
                </div>
                <div className={s.aktionen}>
                  <button type="button" className={s.aktion} onClick={() => mit(p, '04-was-passt-zu-rolf')}>Interessen ändern</button>
                  <button type="button" className={s.aktion} onClick={() => { editPerson(p.id); go('a6-profil-anlegen'); }}>Daten ändern</button>
                  {!p.demo && frage !== p.id && <button type="button" className={s.aktion} onClick={() => setFrage(p.id)}>Entfernen</button>}
                </div>
                {frage === p.id && (
                  <>
                    <p className={s.frage}>{displayName(p)} und alle zugehörigen Vorschläge entfernen?</p>
                    <div className={s.aktionen}>
                      <button type="button" className={s.aktion} onClick={() => setFrage('')}>Nein, behalten</button>
                      <button type="button" className={s.gefahr} onClick={() => { removePerson(p.id); setFrage(''); toast(`${displayName(p)} wurde entfernt.`); }}>Ja, entfernen</button>
                    </div>
                  </>
                )}
              </div>
            )}
          </article>
        );
      })}
      {personen.length > 0 && (
        <button type="button" className={s.hinzufuegen} onClick={() => go('a5-wen-unterstuetzt-du')}>
          <span className={s.plus}><Icon name="plus-b35f00-20" /></span>
          Kontakt hinzufügen
        </button>
      )}
      {state.role !== 'selbst' && (
        <button type="button" className={s.link} onClick={() => setDemo(!demoVisible(state))}>
          Beispielpersonen {demoVisible(state) ? 'ausblenden' : 'zeigen'}
        </button>
      )}
      <button type="button" className={s.link} onClick={() => go('19-partner-und-treffpunkte-vor-ort', 'none')}>Partner &amp; Treffpunkte vor Ort →</button>
      <TabBar active="kontakte" />
    </div>
  );
}
