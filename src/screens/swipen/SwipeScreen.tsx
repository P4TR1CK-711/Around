// 05 Swipen: ein Stapel je Person und Kategorie
import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Sterne } from '../../components/Sterne';
import { TabBar } from '../../components/TabBar';
import { categories, deckFor, kidsArten, offerById, poolFor, reasonFor, whenText, withKm, type Offer } from '../../lib/offers';
import { photoOf } from '../../lib/live';
import { activePerson, clearSeen, displayName, firstName, getState, markSeen, setDemo, unmarkSeen, update, userName, useStore, type Person, type State } from '../../lib/store';
import type { Category, KidsArt } from '../../data/offers/types';
import { useNav } from '../../nav';
import { editPerson } from '../onboarding/flow';
import { waehle } from '../uebersicht/parts/daten';
import { accept, direct, grownUpFor, inviteAlong, isJob, jobStand, kidsNote, needsParents } from './accept';
import { spokenText, Vorlesen } from './Vorlesen';
import { pillsOf } from './pills';
import s from './SwipeScreen.module.css';

/** Ab dieser Strecke (px) zählt das Wischen. */
const THRESHOLD = 90;
const FLY_MS = 220;

/** Ja und Nein der Reihe nach, je Person und Kategorie, für „Rückgängig“; bleibt beim Ausflug auf die Detailseite erhalten. */
type Step = { offerId: string; proposalId?: string };
const steps: Record<string, Step[]> = {};

/** Schritt zurücknehmen: Karte wieder auf den Stapel, bei einem Ja auch die Anmeldung entfernen. */
function revert(personId: string, { offerId, proposalId }: Step) {
  if (proposalId) update((s) => ({ proposals: s.proposals.filter((x) => x.id !== proposalId) }));
  unmarkSeen(personId, offerId);
}

const cover = (url: string) => ({ background: `url("${url}") center / cover no-repeat` });

function CardFace({ offer: o, person: p, progress }: { offer: Offer; person: Person; progress: string }) {
  return (
    <>
      <div className={s.photo} style={cover(o.photo)}>
        <p className={s.counter}>{progress}</p>
        <Sterne offer={o} className={s.sterne} />
      </div>
      <div className={s.cardBody}>
        <div className={s.pills}>
          {pillsOf(o).map((t) => <span key={t} className={s.pill}>{t}</span>)}
        </div>
        <h2 className={s.title}>{o.title}</h2>
        <p className={s.row}><span className={s.rowIcon}><Icon name="pin-6e6475-16" /></span>{withKm(o.org, o)}</p>
        <p className={s.row}><span className={s.rowIcon}><Icon name="clock-6e6475-16" /></span>{whenText(o)}</p>
        <div className={s.reason}>
          <p className={s.reasonLabel}>{p.me ? 'Passt zu dir' : `Passt zu ${firstName(p.name)}`}</p>
          <p className={s.reasonText}>{reasonFor(p, o)}</p>
        </div>
      </div>
    </>
  );
}

function Deck({ person: p, category, art, state }: { person: Person; category: Category; art?: KidsArt; state: State }) {
  const { go } = useNav();
  // Was schon vor dem Wischen vereinbart war, zählt nicht mit: Der erste Vorschlag ist „1 von …“
  const pool = poolFor(p, category, state, art).filter((o) => (state.seen[p.id] ?? []).includes(o.id) || !state.proposals.some((x) => x.personId === p.id && x.offerId === o.id && x.status !== 'abgesagt'));
  const deck = deckFor(p, category, state, art);
  const offer: Offer | undefined = deck[0];
  const next: Offer | undefined = deck[1];
  const key = `${p.id}/${category}/${art ?? ''}`;

  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [fly, setFly] = useState<-1 | 0 | 1>(0);
  const start = useRef<{ id: number; x: number; y: number; t: number; moved: boolean; swiping: boolean } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const card = useRef<HTMLDivElement>(null);
  const keepFocus = useRef(false);
  // Bestätigung nach einem Ja für sich selbst, bis zur nächsten Aktion
  const [done, setDone] = useState<(Step & { title: string; page: string }) | null>(null);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (keepFocus.current) card.current?.focus({ preventScroll: true });
    keepFocus.current = false;
  }, [offer?.id]);

  const decide = (yes: boolean) => {
    if (!offer || fly) return;
    setDone(null);
    const finish = () => {
      timer.current = undefined;
      setFly(0);
      setDx(0);
      if (yes) {
        const proposalId = accept(p, offer, go, true);
        if (!direct(p)) return;
        (steps[key] ??= []).push({ offerId: offer.id, proposalId });
        setDone({ offerId: offer.id, proposalId, title: offer.title, page: pageOf(offer) });
      } else {
        (steps[key] ??= []).push({ offerId: offer.id });
        markSeen(p.id, offer.id);
      }
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    setFly(yes ? 1 : -1);
    timer.current = window.setTimeout(finish, FLY_MS);
  };

  const undo = () => {
    setDone(null);
    const step = steps[key]?.pop();
    if (step) revert(p.id, step);
  };
  const takeBack = () => {
    if (!done) return;
    steps[key] = (steps[key] ?? []).filter((x) => x.proposalId !== done.proposalId);
    revert(p.id, done);
    setDone(null);
  };

  const pageOf = (o: Offer) => (o.own ? 'angebot-neu' : `angebot-${o.id}`);
  const show = (offerId: string, page: string) => {
    update({ offerId });
    go(page);
  };
  const open = () => offer && show(offer.id, pageOf(offer));

  const doneOffer = done ? offerById(done.offerId) : undefined;
  const along = p.kids ? grownUpFor(doneOffer, state) : undefined;
  const confirmation = done && (
    <div className={s.done} role="status">
      <span className={s.haken}><Icon name="check-white-30" /></span>
      <p className={s.doneTitel}>{isJob(doneOffer) ? `${jobStand(p)}: ${done.title}` : p.kids ? `${firstName(p.name)} ist angemeldet: ${done.title}` : `Du bist dabei: ${done.title}`}</p>
      <p className={s.doneText}>{isJob(doneOffer) ? (needsParents(p) ? 'Mit Einverständnis der Eltern geht es los.' : 'Vor dem ersten Einsatz sprecht ihr miteinander.') : p.kids ? (along ? 'Wer kommt mit?' : kidsNote(p)) : 'Du kannst jederzeit absagen.'}</p>
      {p.kids && p.note?.trim() && <p className={s.gutZuWissen}>Das erfährt der Anbieter: „{p.note.trim()}“</p>}
      <div>
        {along && <button type="button" className={s.along} onClick={() => inviteAlong(along, doneOffer!, go)}>{displayName(along)} dazu einladen</button>}
        <button type="button" onClick={takeBack}>Doch nicht</button>
        <button type="button" onClick={() => show(done.offerId, done.page)}>Ansehen</button>
        <button type="button" className={along ? s.weiter : s.along} onClick={() => setDone(null)}>Weiter wischen</button>
      </div>
    </div>
  );

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (fly || !e.isPrimary || e.button !== 0) return;
    start.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false, swiping: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const a = start.current;
    if (!a || a.id !== e.pointerId) return;
    const x = e.clientX - a.x, y = e.clientY - a.y;
    if (Math.hypot(x, y) > 8 && !a.moved) {
      a.moved = true;
      a.swiping = Math.abs(x) > Math.abs(y);
      if (a.swiping) setDragging(true);
    }
    if (a.swiping) setDx(x);
  };
  const cancel = () => {
    start.current = null;
    setDragging(false);
    setDx(0);
  };
  const up = (e: PointerEvent) => {
    const a = start.current;
    if (!a || a.id !== e.pointerId) return;
    start.current = null;
    setDragging(false);
    if (!a.moved) return open();
    if (!a.swiping) return;
    const x = e.clientX - a.x;
    const flick = Math.abs(x) > 30 && Math.abs(x) / Math.max(1, e.timeStamp - a.t) > 0.5;
    if (Math.abs(x) >= THRESHOLD || flick) decide(x > 0);
    else setDx(0);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      keepFocus.current = true;
      decide(e.key === 'ArrowRight');
    } else if (e.key === 'Enter') {
      e.preventDefault();
      open();
    }
  };

  if (!offer) {
    return (
      <>
      {confirmation}
      <div className={s.empty}>
        <h2 className={s.title}>
          {pool.length ? `Das waren alle ${p.kids ? `Vorschläge für ${firstName(p.name)}` : `${categories.find((c) => c.id === category)!.label}-Vorschläge`}${p.ort ? ` im Umkreis von ${p.km} km` : ''}.` : p.ort ? `Im Umkreis von ${p.km} km gibt es hier gerade nichts.` : 'Hier gibt es gerade nichts.'}
        </h2>
        <p className={s.emptyText}>Du kannst von vorn beginnen oder die Suche anpassen.</p>
        {pool.length > 0 && (
          <Button kind="primary" onClick={() => { delete steps[key]; setDone(null); clearSeen(p.id, pool.map((o) => o.id)); }}>Nochmal von vorn</Button>
        )}
        <Button kind="secondary" to="04-was-passt-zu-rolf">Umkreis und Interessen ändern</Button>
        {steps[key]?.length ? <Button kind="secondary" onClick={undo}>Rückgängig</Button> : null}
      </div>
      </>
    );
  }

  const position = pool.length - deck.length + 1;
  const x = fly ? fly * 480 : dx;
  const style: CSSProperties = { transform: x ? `translateX(${x}px) rotate(${x / 22}deg)` : undefined };
  const stamp = (v: number) => ({ opacity: Math.max(0, Math.min(1, v / THRESHOLD)) });

  return (
    <>
      <p className="sr-only" aria-live="polite">{`Vorschlag ${position} von ${pool.length}: ${offer.title}`}</p>
      <div className={s.stack}>
        {next && (
          <div key={next.id} className={`${s.card} ${s.behind} ${dx || fly ? '' : s.ruht}`} aria-hidden>
            <CardFace offer={next} person={p} progress={`${position + 1} von ${pool.length}`} />
          </div>
        )}
        <div
          key={offer.id}
          ref={card}
          className={`${s.card} ${s.top} ${dragging ? '' : s.snap}`}
          style={style}
          role="group"
          tabIndex={0}
          aria-label={`${offer.title}. Enter: Details, Pfeil rechts: Ja, Pfeil links: Nein`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={cancel}
          onKeyDown={keys}
        >
          <CardFace offer={offer} person={p} progress={`${position} von ${pool.length}`} />
          <span className={`${s.stamp} ${s.stampJa}`} style={stamp(x)} aria-hidden>Ja</span>
          <span className={`${s.stamp} ${s.stampNein}`} style={stamp(-x)} aria-hidden>Nein</span>
        </div>
        <Vorlesen className={s.read} text={spokenText(offer)} />
      </div>
      {!p.ort && (
        <button type="button" className={s.ortButton} onClick={() => { editPerson(p.id); go('a6-profil-anlegen'); }}>Wohnort eintragen</button>
      )}
      {confirmation}
      <div className={s.actions}>
        <div className={s.action}>
          <button type="button" className={`${s.round} ${s.undo}`} onClick={undo} disabled={!steps[key]?.length} aria-label="Rückgängig">
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></svg>
          </button>
          <span aria-hidden>Rückgängig</span>
        </div>
        <div className={s.action}>
          <button type="button" className={`${s.round} ${s.big}`} onClick={() => decide(false)} aria-label="Nein"><Icon name="x-b35f00-30" /></button>
          <span aria-hidden>Nein</span>
        </div>
        <div className={s.action}>
          <button type="button" className={`${s.round} ${s.info}`} onClick={open} aria-label="Details ansehen"><Icon name="info-6e6475-24" /></button>
          <span aria-hidden>Mehr</span>
        </div>
        <div className={s.action}>
          <button type="button" className={`${s.round} ${s.big} ${s.ja}`} onClick={() => decide(true)} aria-label="Ja"><Icon name="check-white-30" /></button>
          <span aria-hidden>Ja</span>
        </div>
      </div>
    </>
  );
}

const SearchIcon = () => <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;

export function SwipeScreen() {
  const state = useStore();
  const { go } = useNav();
  const p = activePerson(state);

  if (!p.id) {
    return (
      <div className={`${s.root} ${s.aktivitaet}`}>
        <div className={s.headerBg} />
        <Header tone="hell" />
        <div className={s.empty}>
          <h2 className={s.title}>Für wen möchtest du suchen?</h2>
          <p className={s.emptyText}>Leg zuerst eine Person an. Dann zeigen wir dir passende Vorschläge.</p>
          <Button kind="primary" to="a5-wen-unterstuetzt-du">Person hinzufügen</Button>
          <button type="button" className={s.textButton} onClick={() => setDemo(true)}>Mit Beispielpersonen ausprobieren</button>
        </div>
        <TabBar active="swipen" />
      </div>
    );
  }

  const tabs = p.kids ? [] : categories.filter((c) => c.id !== 'kinder' && p.kinds.includes(c.id));
  const category: Category = p.kids ? 'kinder' : tabs.some((c) => c.id === state.category) ? state.category : tabs[0]?.id ?? 'aktivitaet';
  // Leere Reiter ausblenden, z. B. bei ganz kleinen Kindern
  const arten = kidsArten.filter((a) => p.kids && poolFor(p, 'kinder', state, a.id).length > 0);
  const art = !p.kids ? undefined : arten.some((a) => a.id === state.kidsArt) ? state.kidsArt : arten[0]?.id ?? 'einmal';
  const reiter = p.kids
    ? arten.map((a) => ({ id: a.id, label: a.label, on: a.id === art, pick: () => update({ kidsArt: a.id }) }))
    : tabs.map((c) => ({ id: c.id, label: c.label, on: c.id === category, pick: () => update({ category: c.id }) }));
  const suggestion = p.me ? state.proposals.find((x) => x.personId === p.id && x.status === 'gesendet' && x.from) : undefined;
  const who = (
    <>
      <span className={s.avatar} style={cover(photoOf(p))} />
      <span className={s.whoText}>
        <span className={s.forLabel}>Vorschläge für</span>
        <span className={s.forName}>{`dich, ${firstName(p.name) || userName(state)}`}</span>
      </span>
    </>
  );

  return (
    <div className={`${s.root} ${s[category]}`}>
      <div className={s.headerBg} />
      <div className={s.kopfzeile}>
        <Header tone={category === 'job' ? 'dunkel' : 'hell'} />
        <button type="button" className={s.suchen} aria-label="Suchen" onClick={() => go('05s-suchen')}>
          <SearchIcon />
          <span>Suchen</span>
        </button>
      </div>
      <div className={s.forWhom}>
        {p.me ? (
          <div className={s.who}>{who}</div>
        ) : (
          <div className={s.people} role="group" aria-label="Für wen suchst du?">
            {state.people.map((x) => (
              <button key={x.id} type="button" className={s.person} aria-pressed={x.id === p.id} onClick={() => update(waehle(state, x))}>
                <span className={s.avatar} style={cover(photoOf(x))} />
                <span className={s.personName}>{x.me ? 'Ich' : displayName(x)}</span>
              </button>
            ))}
            <button type="button" className={s.person} onClick={() => go('a5-wen-unterstuetzt-du')} aria-label="Person hinzufügen">
              <span className={`${s.avatar} ${s.add}`} aria-hidden>+</span>
              <span className={s.personName} aria-hidden>Neu</span>
            </button>
          </div>
        )}
        {p.channel === 'Anruf' && !p.me && !p.kids && (
          <button type="button" className={s.call} onClick={() => {
            // Die Anruf-Hilfe soll diese Person zeigen, nicht die des zuletzt angesehenen Vorschlags
            const open = state.proposals.find((x) => x.personId === p.id && (x.status === 'anruf' || x.status === 'gesendet'));
            update({ activeId: p.id, proposalId: open?.id ?? '' });
            go('d5-lena-ruft-oma-inge-an');
          }}>
            <span className={s.rowIcon}><Icon name="phone-white-16" /></span>
            Anrufen
          </button>
        )}
      </div>
      {suggestion && (
        <button type="button" className={s.suggestion} onClick={() => { update({ proposalId: suggestion.id }); go('16-deine-naechsten-aktivitaeten'); }}>
          {suggestion.from!.name} hat dir etwas vorgeschlagen
          <span aria-hidden>›</span>
        </button>
      )}
      {reiter.length > 0 && (
        <div className={s.tabs} role="tablist" aria-label="Art der Vorschläge">
          {reiter.map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={c.on} className={s.tab} onClick={c.pick}>{c.label}</button>
          ))}
        </div>
      )}
      <Deck key={`${p.id}/${category}/${art ?? ''}`} person={p} category={category} art={art} state={state} />
      <TabBar active="swipen" />
    </div>
  );
}

/** Alte Links: stellen Person bzw. Kategorie einmal ein und zeigen dann den Stapel. */
function preset(patch: () => Partial<State>): ComponentType {
  return function Preset() {
    const [ready, setReady] = useState(false);
    useEffect(() => {
      // Nur beim ersten Besuch: „Zurück“ soll die inzwischen getroffene Auswahl nicht überschreiben.
      if (!history.state?.aroundPreset) {
        update(patch());
        history.replaceState({ ...history.state, aroundPreset: true }, '');
      }
      setReady(true);
    }, []);
    return ready ? <SwipeScreen /> : null;
  };
}

export const routes = {
  '05-swipen': SwipeScreen,
  '05b-swipen-naechste-karte': SwipeScreen,
  '05c-swipen-jobs': preset(() => ({ category: 'job' })),
  '05d-swipen-ehrenamt': preset(() => ({ category: 'ehrenamt' })),
  '05e-swipen-fuer-oma-inge': preset(() => ({ activeId: 'inge' })),
  'b7-fuer-mich-aussuchen': preset(() => ({ activeId: getState().people.find((p) => p.me)?.id ?? 'rolf' })),
};
