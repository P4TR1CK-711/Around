// R1 Für mich: die Ansicht der Person, die Vorschläge bekommt
import { useState } from 'react';
import { Logo } from '../../components/Logo';
import { toast } from '../../components/Toast';
import { photoOf, userPhoto } from '../../lib/live';
import { costText, whenText } from '../../lib/offers';
import { isPast, statusText } from '../../lib/status';
import { activePerson, firstName, update, updateProposal, userName, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { eintraege, type Eintrag } from '../uebersicht/parts/daten';
import { Antworten, vorher, type Vorher } from './parts/Antworten';
import { OfferPhoto } from './parts/OfferPhoto';
import { defaultMessage, isHidden, placeFor } from './parts/view';
import s from './FuerMich.module.css';

export const routes = { 'r1-fuer-mich': FuerMich };

export default function FuerMich() {
  const { go } = useNav();
  const state = useStore();
  const me = activePerson(state);
  const sender = userName(state);
  const [undo, setUndo] = useState<Record<string, Vorher>>({});
  const [frage, setFrage] = useState('');

  const mine = eintraege(state).filter((e) => e.person.id === me.id);
  // „Ich rufe an“ ohne Bitte der Person ist noch nicht beantwortet
  const offen = (e: Eintrag) => e.p.status === 'gesendet' || (e.p.status === 'anruf' && !e.p.callback);
  const neu = mine.filter(offen).sort((a, b) => b.p.at.localeCompare(a.p.at));
  const termine = mine.filter((e) => e.p.status === 'zugesagt');
  const beantwortet = mine.filter((e) => !offen(e) && e.p.status !== 'zugesagt');

  const open = (e: Eintrag, slug = '10-rolf-zusagen-oder-absagen') => {
    update({ proposalId: e.p.id, offerId: e.offer.id });
    go(slug);
  };
  const remember = (id: string, before: Vorher) => setUndo((u) => ({ ...u, [id]: before }));
  const restore = (id: string) => {
    updateProposal(id, undo[id]);
    setUndo(({ [id]: _, ...rest }) => rest);
  };
  const cancel = (e: Eintrag) => {
    remember(e.p.id, vorher(e.p));
    updateProposal(e.p.id, { status: 'abgesagt', cancelled: true, reasons: undefined });
    setFrage('');
    toast(`Abgesagt. ${e.p.from?.name ?? sender} sieht deine Antwort.`);
  };

  const hiddenFor = (e: Eintrag) => isHidden(me) && e.p.status !== 'vorbei';
  const titel = (e: Eintrag) => (hiddenFor(e) ? 'Eine kleine Überraschung' : e.offer.title);

  /** Kompakte Karte für Termine und Beantwortetes */
  const kurz = (e: Eintrag) => (
    <button type="button" className={s.kopf} onClick={() => open(e)}>
      <span className={s.foto}>
        <span className={hiddenFor(e) ? s.blur : ''} style={{ backgroundImage: `url("${e.offer.photo}")` }} />
      </span>
      <span className={s.spalte}>
        <span className={s.name}>{titel(e)}</span>
        <span className={s.info}>{whenText(e.offer, e.p.date)}</span>
        <span className={s.info}>{placeFor(me, e.offer)}</span>
        <span className={s.info}>{costText(e.offer)}{e.offer.ride ? ' · Fahrdienst möglich' : ''}</span>
      </span>
    </button>
  );
  const status = (e: Eintrag) => <p className={`${s.status} ${e.p.status === 'zugesagt' ? '' : s.aus}`}>{statusText(e.p, { ...me, me: true })}</p>;
  const zurueck = (e: Eintrag) => undo[e.p.id] && <button type="button" className={s.quiet} onClick={() => restore(e.p.id)}>Rückgängig</button>;

  return (
    <div className={s.root}>
      <div className={s.header}>
        <Logo />
        <button type="button" className={s.profil} style={{ backgroundImage: `url("${photoOf(me)}")` }} onClick={() => go('24-mein-konto-lena')} aria-label="Mein Konto" />
      </div>
      <h1 className={s.titel}>Hallo {firstName(me.name)}!</h1>
      <p className={s.lead}>{sender} sucht dir ab und zu etwas aus. Du entscheidest.</p>

      <h2 className={s.abschnitt}>Neu für dich</h2>
      {neu.length === 0 && <p className={s.leer}>Gerade nichts Neues. {sender} schlägt dir bald wieder etwas vor.</p>}
      {neu.map((e) => {
        const from = e.p.from?.name ?? sender;
        return (
          <article key={e.p.id} className={s.karte}>
            <button type="button" className={s.neu} onClick={() => open(e)}>
              <OfferPhoto offer={e.offer} hidden={hiddenFor(e)} className={s.bild} />
              <span className={s.name}>{titel(e)}</span>
              <span className={s.info}>{whenText(e.offer, e.p.date)}</span>
              <span className={s.info}>{placeFor(me, e.offer)}</span>
              <span className={s.info}>{costText(e.offer)}{e.offer.ride ? ' · Fahrdienst möglich' : ''}</span>
              <span className={s.mehr}>Details ansehen</span>
            </button>
            <p className={s.von}>
              <span className={s.mini} style={{ backgroundImage: `url("${e.p.from?.photo ?? userPhoto()}")` }} />
              Von {from}{e.p.companion ? ' · kommt mit' : ''}
            </p>
            <p className={s.nachricht}>{e.p.message || defaultMessage(me, e.offer, e.p.companion)}</p>
            <Antworten p={e.p} onAnswer={(before, yes) => { remember(e.p.id, before); toast(yes ? `Schön, du bist dabei. ${from} weiß Bescheid.` : `Antwort gesendet. ${from} weiß Bescheid.`); }}>
              <button type="button" className={s.quiet} onClick={() => open(e, '10b-rolf-anderer-tag')}>Anderer Tag oder anrufen</button>
            </Antworten>
          </article>
        );
      })}

      {termine.length > 0 && <h2 className={s.abschnitt}>Deine Termine</h2>}
      {termine.map((e) => (
        <article key={e.p.id} className={s.karte}>
          {kurz(e)}
          {status(e)}
          {isPast(e.date) ? (
            <button type="button" className={s.quiet} onClick={() => open(e, '17-rolf-wie-war-s')}>Wie war’s?</button>
          ) : frage === e.p.id ? (
            <>
              <p className={s.frage}>Wirklich absagen?</p>
              <div className={s.zeile}>
                <button type="button" className={s.knopf} onClick={() => setFrage('')}>Nein, behalten</button>
                <button type="button" className={s.gefahr} onClick={() => cancel(e)}>Ja, absagen</button>
              </div>
            </>
          ) : (
            <div className={s.zeile}>
              <button type="button" className={s.knopf} onClick={() => setFrage(e.p.id)}>Doch absagen</button>
            </div>
          )}
          {zurueck(e)}
        </article>
      ))}

      {beantwortet.length > 0 && <h2 className={s.abschnitt}>Schon beantwortet</h2>}
      {beantwortet.map((e) => (
        <article key={e.p.id} className={s.karte}>
          {kurz(e)}
          {status(e)}
          {zurueck(e)}
        </article>
      ))}
    </div>
  );
}
