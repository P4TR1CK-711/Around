// 16 Deine Termine
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { TabBar } from '../../components/TabBar';
import { toast } from '../../components/Toast';
import { offerById, whenText } from '../../lib/offers';
import { photoOf, userPhoto } from '../../lib/live';
import { enterPersona } from '../../lib/personas';
import { isPast, statusText } from '../../lib/status';
import { currentProposal, firstName, toggleSaved, update, updateProposal, userName, useStore, type Person } from '../../lib/store';
import { isJob, jobStand } from '../swipen/accept';
import { useNav } from '../../nav';
import { Antworten, type Vorher } from '../vorschlag/parts/Antworten';
import { eindeutig, eintraege, gruppe, label, ueberschneidung, waehle, type Eintrag, type Gruppe } from './parts/daten';
import { useOeffnen } from './parts/oeffnen';
import { ViewSwitch } from './parts/ViewSwitch';
import s from './parts/ui.module.css';

export const routes = { '16-deine-naechsten-aktivitaeten': Aktivitaeten };

const tabs: { id: Gruppe; titel: string; leer: string }[] = [
  { id: 'offen', titel: 'Offen', leer: 'Gerade ist nichts offen.' },
  { id: 'zugesagt', titel: 'Zugesagt', leer: 'Noch nichts zugesagt.' },
  { id: 'vorbei', titel: 'Erledigt', leer: 'Hier landet, was vorbei, abgelehnt oder abgesagt ist.' },
];

/** Stand aus lib/status, ergänzt um Gründe bzw. die Erinnerung. */
function stand({ p, person, date, offer }: Eintrag) {
  // Jugendliche und ihr Job: Interesse, noch keine Anmeldung
  if (p.status === 'zugesagt' && person.kids && isJob(offer)) return jobStand(person);
  const text = statusText(p, person);
  if (p.status === 'abgesagt' && p.reasons?.length) return `${text} · ${p.reasons.join(', ')}`;
  if (p.status === 'zugesagt' && date && !isPast(date)) return `${text} · Erinnerung kommt am Vortag`;
  return text;
}

export default function Aktivitaeten() {
  const state = useStore();
  const { go } = useNav();
  const { zu, detail } = useOeffnen();
  // Unbeantwortete Vorschläge an einen selbst gehen vor. Sonst bestimmt der zuletzt angesehene den Reiter, damit „Zurück“ wieder dort landet.
  const [tab, setTab] = useState<Gruppe>(() => {
    const sichtbar = eintraege(state), c = currentProposal();
    // Direkt nach einer Zusage zuerst genau diese zeigen
    const gerade = !!c && c.status === 'zugesagt' && Date.now() - +new Date(c.at) < 60_000;
    if (!gerade && sichtbar.some((e) => e.person.me && e.p.status === 'gesendet')) return 'offen';
    const zuletzt = c && sichtbar.some((e) => e.p.id === c.id) ? gruppe(c) : 'offen';
    // Nie mit einem leeren Reiter beginnen, solange ein anderer etwas zeigt
    return ([zuletzt, 'offen', 'zugesagt', 'vorbei'] as Gruppe[]).find((g) => sichtbar.some((e) => gruppe(e.p) === g)) ?? 'offen';
  });
  const [filter, setFilter] = useState('');
  const [frage, setFrage] = useState('');
  const [undo, setUndo] = useState<{ id: string; before: Vorher; text: string } | null>(null);

  const alle = eintraege(state);
  const personen = state.people.filter((p) => alle.some((e) => e.person.id === p.id));
  const gewaehlt = personen.length > 1 && personen.some((p) => p.id === filter) ? filter : '';
  const gefiltert = alle.filter((e) => !gewaehlt || e.person.id === gewaehlt);
  const list = gefiltert.filter((e) => gruppe(e.p) === tab);
  const gemerkt = state.people.filter((p) => !gewaehlt || p.id === gewaehlt)
    .flatMap((person) => (state.saved[person.id] ?? []).flatMap((id) => {
      const offer = offerById(id, state, person);
      return offer ? [{ person, offer }] : [];
    }));
  const ansehen = (person: Person, offerId: string, own?: boolean) => {
    update((st) => ({ ...waehle(st, person), offerId }));
    go(own ? 'angebot-neu' : `angebot-${offerId}`);
  };

  const absagen = (e: Eintrag) => {
    setUndo({ id: e.p.id, before: { status: e.p.status, cancelled: e.p.cancelled }, text: `Abgesagt: ${e.offer.title}` });
    updateProposal(e.p.id, { status: 'abgesagt', cancelled: true });
    setFrage('');
  };
  const mitkommen = (e: Eintrag) => {
    updateProposal(e.p.id, { companion: !e.p.companion, companionOff: !!e.p.companion });
    toast(`${label(e.person)} weiß Bescheid.`);
  };
  const antworten = (e: Eintrag) => {
    // Die Demo-Person Rolf hat eine eigene Ansicht, alle anderen zeigen die Handy-Vorschau
    if (state.persona && e.person.id === 'rolf') {
      update({ proposalId: e.p.id });
      enterPersona('rolf');
      go('r1-fuer-mich');
    } else zu(e, '10-rolf-zusagen-oder-absagen');
  };
  /** Ein Vorschlag an mich selbst, den ich noch beantworten muss */
  const anMich = (e: Eintrag) => !!e.person.me && e.p.status === 'gesendet' && !!e.p.from;

  return (
    <div className={s.root}>
      <Header />
      <h1 className={s.titel}>Deine Termine</h1>
      <ViewSwitch active="Liste" />
      <div className={s.switch} role="tablist" aria-label="Status">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === tab} className={s.segment} onClick={() => setTab(t.id)}>
            {t.titel} ({gefiltert.filter((e) => gruppe(e.p) === t.id).length})
          </button>
        ))}
      </div>
      {personen.length > 1 && (
        <div className={s.chips} role="group" aria-label="Person">
          <button type="button" className={s.chip} aria-pressed={!gewaehlt} onClick={() => setFilter('')}>Alle</button>
          {personen.map((p) => (
            <button key={p.id} type="button" className={s.chip} aria-pressed={p.id === gewaehlt} onClick={() => setFilter(p.id)}>{eindeutig(state, p, 'Ich')}</button>
          ))}
        </div>
      )}
      {undo && (
        <div className={s.banner} role="status">
          <span>{undo.text}</span>
          <button type="button" onClick={() => { updateProposal(undo.id, undo.before); setUndo(null); }}>Rückgängig</button>
        </div>
      )}
      {list.length === 0 && (
        <div className={s.leer}>
          <p className={s.text}>{tabs.find((t) => t.id === tab)!.leer}</p>
          <Button kind="primary" to="05-swipen">Angebote entdecken</Button>
        </div>
      )}
      {list.map((e) => (
        <article key={e.p.id} className={s.karte}>
          <button type="button" className={s.kopf} onClick={() => detail(e)}>
            <span className={s.foto} style={{ backgroundImage: `url("${e.offer.photo}")` }} />
            <span className={s.spalte}>
              <span className={s.name}>{e.offer.title}</span>
              <span className={s.info}>{whenText(e.offer, e.p.date)}</span>
              <span className={s.fuer}>
                <span className={s.mini} style={{ backgroundImage: `url("${photoOf(e.person)}")` }} />
                Für {e.person.demo ? label(e.person, 'dich') : eindeutig(state, e.person, 'dich')}
                {e.person.demo && <span className={`${s.tag} ${s.tagLila}`}>Beispiel</span>}
              </span>
            </span>
          </button>
          <p className={`${s.status} ${tab === 'vorbei' ? s.statusAus : ''}`}>{stand(e)}</p>
          {ueberschneidung(e, alle) && <p className={s.text}>Achtung: zur gleichen Zeit wie „{ueberschneidung(e, alle)!.offer.title}“.</p>}
          {anMich(e) && (
            <>
              <p className={s.fuer}>
                <span className={s.mini} style={{ backgroundImage: `url("${e.p.from?.photo ?? userPhoto()}")` }} />
                Von {e.p.from?.name ?? userName(state)}
              </p>
              {e.p.message && <p className={s.text}>{e.p.message}</p>}
              <Antworten p={e.p} onAnswer={(before, yes) => { setUndo({ id: e.p.id, before, text: `${yes ? 'Angenommen' : 'Abgelehnt'}: ${e.offer.title}` }); toast(`Antwort gesendet. ${e.p.from?.name ?? userName(state)} weiß Bescheid.`); }}>
                <button type="button" className={s.leise} onClick={() => detail(e)}>Details</button>
              </Antworten>
            </>
          )}
          {e.p.status === 'gesendet' && !anMich(e) && (
            <>
              <div className={s.aktionen}>
                <button type="button" className={s.aktion} onClick={() => toast(`Erinnerung an ${label(e.person, 'dich')} geschickt (im Prototyp nur angedeutet).`)}>Nachfragen</button>
                <button type="button" className={s.haupt} onClick={() => zu(e, '08-vorschlag-gesendet')}>Ansehen</button>
              </div>
              {state.role === 'angehoerige' && !e.person.me && (
                <button type="button" className={s.leise} onClick={() => antworten(e)}>Demo: als {firstName(e.person.name)} antworten</button>
              )}
            </>
          )}
          {e.p.status === 'anruf' && (
            <div className={s.aktionen}>
              <button type="button" className={s.haupt} onClick={() => zu(e, 'd5-lena-ruft-oma-inge-an')}>Jetzt anrufen</button>
            </div>
          )}
          {e.p.status === 'zugesagt' &&
            (isPast(e.date) ? (
              <div className={s.aktionen}>
                <button type="button" className={s.haupt} onClick={() => zu(e, '17-rolf-wie-war-s')}>Wie war’s?</button>
              </div>
            ) : frage === e.p.id ? (
              <>
                <p className={s.frage}>Wirklich absagen? {e.person.me || e.person.kids ? 'Der Anbieter bekommt Bescheid.' : `${label(e.person)} und der Anbieter bekommen Bescheid.`}</p>
                <div className={s.aktionen}>
                  <button type="button" className={s.aktion} onClick={() => setFrage('')}>Nein, behalten</button>
                  <button type="button" className={s.gefahr} onClick={() => absagen(e)}>Ja, absagen</button>
                </div>
              </>
            ) : (
              <>
                <div className={s.aktionen}>
                  <button type="button" className={s.aktion} onClick={() => setFrage(e.p.id)}>Absagen</button>
                </div>
                {!e.person.me && (e.p.companion || e.p.companionOff) && (
                  <button type="button" className={s.leise} onClick={() => mitkommen(e)}>{e.p.companion ? 'Ich komme doch nicht mit' : 'Ich komme doch mit'}</button>
                )}
                <button type="button" className={s.leise} onClick={() => zu(e, '17-rolf-wie-war-s')}>Demo: Termin ist vorbei</button>
              </>
            ))}
        </article>
      ))}
      {gemerkt.length > 0 && <h2 className={s.abschnitt}>Gemerkt</h2>}
      {gemerkt.map(({ person, offer }) => (
        <article key={`${person.id}/${offer.id}`} className={s.karte}>
          <button type="button" className={s.kopf} onClick={() => ansehen(person, offer.id, offer.own)}>
            <span className={s.foto} style={{ backgroundImage: `url("${offer.photo}")` }} />
            <span className={s.spalte}>
              <span className={s.name}>{offer.title}</span>
              <span className={s.info}>{whenText(offer)}</span>
              <span className={s.fuer}>
                <span className={s.mini} style={{ backgroundImage: `url("${photoOf(person)}")` }} />
                Für {person.demo ? label(person, 'dich') : eindeutig(state, person, 'dich')}
              </span>
            </span>
          </button>
          <div className={s.aktionen}>
            <button type="button" className={s.aktion} aria-label={`${offer.title} nicht mehr merken`} onClick={() => toggleSaved(person.id, offer.id)}>Entfernen</button>
          </div>
        </article>
      ))}
      <TabBar active="aktivitaeten" />
    </div>
  );
}
