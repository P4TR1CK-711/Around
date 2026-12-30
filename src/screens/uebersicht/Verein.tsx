// 13 Anbieter-Übersicht: eigene Daten; ohne Anmeldung das Beispiel eines Vereins
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Sterne } from '../../components/Sterne';
import { TabBar } from '../../components/TabBar';
import { clearDrafts } from '../../components/form/useForm';
import { TextInput } from '../../components/form/Fields';
import { toast } from '../../components/Toast';
import { vereinAngebote, vereinAngeboteTitel, vereinButton, vereinKennzahlen, vereinKopf, vereinNeuigkeit } from '../../data/uebersicht/verein';
import { PLUS } from '../../data/angebote/preise';
import { avatar } from '../../lib/live';
import { categories, offerById, shortDate, whenText } from '../../lib/offers';
import { firstName, getState, personById, update, updateProposal, useStore, type Published } from '../../lib/store';
import { useNav } from '../../nav';
import { audienceText } from '../angebote/parts/Audience';
import { formRoute, LIMIT_TEXT, limitReached, PICK_KEY, plaetze } from '../angebote/parts/offer';
import s from './Verein.module.css';

export const routes = { '13-verein-uebersicht': Verein };

const badges = { privat: 'PRIVAT', verein: 'VEREIN', firma: 'FIRMA', kommune: 'GEMEINDE' };

/** „Rolf“, „Rolf und Inge“, „Rolf, Inge und Peter“ */
const und = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`);

/** Angebot samt offenen Vorschlägen dazu entfernen. */
const remove = (id: string) =>
  update((st) => ({
    published: st.published.filter((p) => p.id !== id),
    proposals: st.proposals.filter((p) => p.offerId !== id),
    offer: st.offer?.id === id ? null : st.offer,
  }));

function OwnOffer({ item, online }: { item: Published; online: boolean }) {
  const { go } = useNav();
  const [asking, setAsking] = useState(false);
  /** Wem gerade geschrieben wird */
  const [an, setAn] = useState('');
  const [text, setText] = useState('');
  const o = offerById(item.id);
  const [open, setOpen] = useState(true);
  const mine = useStore().proposals.filter((p) => p.offerId === item.id).flatMap((p) => {
    const person = personById(p.personId);
    return person ? [{ ...p, name: firstName(person.name), alter: person.kids ? person.age : undefined, note: person.kids ? person.note : undefined }] : [];
  });
  const ja = mine.filter((p) => p.status === 'zugesagt');
  // Wer einen anderen Tag gewählt hat, zählt nicht für den ursprünglichen Termin.
  const anders = (p: (typeof ja)[number]) => !!item.date && !!p.date && p.date !== item.date;
  const kommen = ja.filter((p) => !anders(p)), wunsch = ja.filter(anders);
  // Eine Ablehnung bleibt privat: Nur echte Absagen nach einer Zusage werden gezeigt.
  const abgesagt = mine.filter((p) => p.status === 'abgesagt' && p.cancelled === true).map((p) => p.name);
  const edit = () => {
    const { org: _, online: __, paused: ___, ...draft } = item;
    update({ offer: draft });
    go(formRoute[item.kind]);
  };
  // Als neues Angebot: ohne Kennung und ohne Termin.
  const copy = () => {
    // Der Grenz-Screen erklärt das Limit und führt zu Privat Plus.
    if (limitReached(item.kind)) return go(formRoute[item.kind]);
    const { id: _, org: __, online: ___, paused: ____, ...draft } = item;
    clearDrafts();
    update({ offer: { ...draft, date: '' } });
    toast('Kopie erstellt. Bitte prüfe Text und Termin.');
    go(formRoute[item.kind]);
  };
  const pause = () => {
    update((st) => ({ published: st.published.map((p) => (p.id === item.id ? { ...p, paused: !item.paused } : p)) }));
    toast(item.paused ? 'Fortgesetzt. Dein Angebot ist wieder zu sehen.' : 'Pausiert. Dein Angebot ist vorerst nicht zu sehen.');
  };
  const category = item.category ?? (item.kind === 'firma' ? 'job' : 'aktivitaet');
  const price = category === 'ehrenamt' ? 'Ohne Bezahlung' : o?.price;
  return (
    <div className={s.eigen}>
      <div className={s.eigenKopf}>
        <div className={s.eigenFoto} style={{ backgroundImage: `url("${o?.photo}")` }} />
        <div className={s.angebotText}>
          <p className={s.angebotName}>{item.title}</p>
          <p className={s.angebotMeta}>{o && whenText(o)}</p>
          <p className={s.angebotMeta}>{categories.find((c) => c.id === category)!.single} · {price}</p>
          <p className={s.angebotMeta}>{category !== 'job' && `${category === 'ehrenamt' ? `${item.seats} ${item.seats === 1 ? 'Person' : 'Personen'} gesucht` : plaetze(item.seats)} · `}{item.place}</p>
          {audienceText(item) && <p className={s.angebotMeta}>{audienceText(item)}</p>}
          {o && <p className={s.angebotMeta}><Sterne offer={o} lang /></p>}
          <p className={`${s.status} ${item.paused ? s.pausiert : online ? s.online : ''}`}>{item.paused ? 'Pausiert' : online ? 'Online' : 'In Prüfung'}</p>
        </div>
      </div>
      {kommen.length > 0 && (
        <>
          <button type="button" className={s.werKommt} aria-expanded={open} onClick={() => setOpen(!open)}>
            <span>{`Wer kommt (${kommen.length})`}</span>
            <span aria-hidden>{open ? '▴' : '▾'}</span>
          </button>
          {open && (
            <ul className={s.liste}>
              {kommen.map((p) => (
                <li key={p.id} className={s.gastBlock}>
                  <div className={s.gast}>
                    <p className={s.zusagen}>{p.name}{p.alter !== undefined && `, ${p.alter} Jahre`}{(p.date || item.date) && ` · ${shortDate(p.date || item.date)}`}</p>
                    <button type="button" className={s.aktion} aria-expanded={an === p.id} onClick={() => { setAn(an === p.id ? '' : p.id); setText(''); }} aria-label={`${p.name} über AROUND anschreiben`}>{p.alter !== undefined ? 'Eltern schreiben' : 'Schreiben'}</button>
                  </div>
                  {p.note && <p className={s.angebotMeta}>Gut zu wissen: {p.note}</p>}
                  {an === p.id && (
                    <>
                      <TextInput id={`nachricht-${p.id}`} label={`Nachricht an ${p.alter !== undefined ? `die Eltern von ${p.name}` : p.name}`} value={text} onChange={setText} rows={2} maxLength={300} placeholder="z. B. Wir treffen uns am Eingang." />
                      <button type="button" className={s.aktion} disabled={!text.trim()} onClick={() => { setAn(''); toast('Nachricht gesendet (Beispiel, es geht nichts raus).'); }}>Nachricht senden</button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {wunsch.map((p) => (
        <div key={p.id} className={s.gast}>
          <p className={s.zusagen}>Wunschtermin: {p.name}, {shortDate(p.date!)}</p>
          {p.moved === false ? (
            <p className={s.angebotMeta}>Bestätigt</p>
          ) : (
            <button type="button" className={s.aktion} onClick={() => { updateProposal(p.id, { moved: false }); toast(`Termin bestätigt. Wir sagen ${p.name} Bescheid.`); }} aria-label={`Wunschtermin von ${p.name} bestätigen`}>Bestätigen</button>
          )}
        </div>
      ))}
      {abgesagt.length > 0 && <p className={s.absagen}>Abgesagt: {abgesagt.join(', ')}</p>}
      {asking ? (
        <div className={s.aktionen} role="group" aria-label={`${item.title} löschen?`}>
          <p className={s.frage}>{ja.length ? `${und(ja.map((p) => p.name))} ${ja.length === 1 ? 'hat' : 'haben'} schon zugesagt. Wirklich löschen? Wir sagen Bescheid.` : 'Wirklich löschen?'}</p>
          <button type="button" className={`${s.aktion} ${s.loeschen}`} onClick={() => { remove(item.id); toast('Angebot gelöscht.'); }}>Ja, löschen</button>
          <button type="button" className={s.aktion} onClick={() => setAsking(false)}>Abbrechen</button>
        </div>
      ) : (
        <div className={s.raster}>
          <button type="button" className={s.aktion} onClick={edit} aria-label={`${item.title} bearbeiten`}>Bearbeiten</button>
          <button type="button" className={s.aktion} onClick={copy} aria-label={`${item.title} kopieren`}>Kopieren</button>
          <button type="button" className={s.aktion} onClick={pause} aria-label={`${item.title} ${item.paused ? 'fortsetzen' : 'pausieren'}`}>{item.paused ? 'Fortsetzen' : 'Pausieren'}</button>
          <button type="button" className={s.aktion} onClick={() => setAsking(true)} aria-label={`${item.title} löschen`}>Löschen</button>
        </div>
      )}
    </div>
  );
}

export default function Verein() {
  const { go } = useNav();
  const { provider, published: all, proposals, user, people } = useStore();
  // Privat anbieten und selbst suchen: Rückweg zu den eigenen Vorschlägen.
  const suchen = () => {
    const me = people.find((p) => p.me);
    update(me ? { role: 'selbst', activeId: me.id } : { role: 'angehoerige' });
    go('05-swipen');
  };
  // Wer als Verein und als Firma anbietet, sieht hier nur die Angebote der aktuellen Art.
  const published = provider ? all.filter((p) => p.kind === provider.kind) : [];
  // Abgebrochenes Bearbeiten verwerfen, damit „Erstellen“ wieder leer beginnt.
  useEffect(() => {
    if (getState().offer?.id) update({ offer: null });
  }, []);
  const zusagen = proposals.filter((p) => p.status === 'zugesagt' && published.some((o) => o.id === p.offerId && (!o.date || !p.date || p.date === o.date))).length;
  const kennzahlen = provider
    ? [{ value: String(published.length), label: published.length === 1 ? 'eigenes Angebot' : 'eigene Angebote' }, { value: String(zusagen), label: zusagen === 1 ? 'Zusage' : 'Zusagen' }]
    : vereinKennzahlen;
  const [limit, setLimit] = useState(false);
  const erstellen = () => {
    if (provider && limitReached(provider.kind)) return setLimit(true);
    go(provider ? formRoute[provider.kind] : 'c1-wer-bietet-an');
  };
  const verify = () => {
    update((st) => ({
      provider: st.provider && { ...st.provider, verified: true },
      published: st.published.map((p) => (p.kind === st.provider?.kind ? { ...p, online: true } : p)),
    }));
    toast('Prüfung abgeschlossen. Deine Angebote sind online.');
  };
  return (
    <div className={s.root}>
      <div className={s.kopfFlaeche} />
      <div className={s.kopf}>
        <div className={s.foto} style={{ backgroundImage: `url("${provider ? (user.photo && firstName(user.vorname) === firstName(provider.contact) ? user.photo : avatar(provider.name)) : vereinKopf.photo}")` }} />
        <div className={s.kopfText}>
          <p className={s.begruessung}>{provider ? `Hallo ${firstName(provider.contact)}` : vereinKopf.greeting}</p>
          <p className={s.verein}>{provider ? provider.name : vereinKopf.club}</p>
          {provider?.verified && provider.kind !== 'privat' && <p className={s.geprueft}>Geprüfter Anbieter</p>}
        </div>
        <div className={`${s.pill} ${s.pillOrange}`}>
          <p className={s.pillText}>{provider ? badges[provider.kind] : vereinKopf.badge}</p>
        </div>
      </div>
      <div className={s.kennzahlen}>
        {kennzahlen.map((k) => (
          <div key={k.label} className={s.kennzahl}>
            <p className={s.zahl}>{k.value}</p>
            <p className={s.zahlLabel}>{k.label}</p>
          </div>
        ))}
      </div>
      {!provider && (
        <div className={s.neuigkeit}>
          <div className={`${s.pill} ${s.pillLila}`}>
            <p className={`${s.pillText} ${s.pillTextWeiss}`}>{vereinNeuigkeit.badge}</p>
          </div>
          <p className={s.neuigkeitText}>{vereinNeuigkeit.text}</p>
        </div>
      )}
      {provider && !provider.verified && (
        <div className={s.neuigkeit} role="status">
          <p className={s.neuigkeitText}>{provider?.kind === 'privat' ? 'Wir sehen jedes private Angebot kurz an. Danach geht es online.' : 'Prüfung läuft. Deine Angebote gehen danach online.'}</p>
          <button type="button" className={s.aktion} onClick={verify}>Prüfung abschließen (Demo)</button>
        </div>
      )}
      {provider?.kind === 'kommune' && <button type="button" className={s.leise} onClick={() => go('e3-kommunen-dashboard')}>Zum Dashboard</button>}
      <p className={s.angeboteTitel}>{vereinAngeboteTitel}</p>
      {published.map((p) => <OwnOffer key={p.id} item={p} online={!!p.online} />)}
      {provider && !published.length && <p className={s.leer}>Noch kein Angebot.</p>}
      {!provider && vereinAngebote.map((a) => (
        <div key={a.title} className={s.angebot}>
          <div className={`${s.angebotIcon} ${s[a.ton]}`}>
            <span className={s.icon}><Icon name={a.icon} /></span>
          </div>
          <div className={s.angebotText}>
            <p className={s.angebotName}>{a.title}</p>
            <p className={s.angebotMeta}>{a.meta} · Beispiel</p>
          </div>
        </div>
      ))}
      <div className={s.spacer} />
      {limit && provider && limitReached(provider.kind) && (
        <>
          <p className={s.hinweis} role="alert">{LIMIT_TEXT}</p>
          <button type="button" className={s.leise} onClick={() => { sessionStorage.setItem(PICK_KEY, PLUS); go('e1-preise-fuer-anbieter'); }}>{`${PLUS} ansehen`}</button>
        </>
      )}
      <Button kind="lila" className={s.btn} onClick={erstellen}>{vereinButton}</Button>
      {provider && <button type="button" className={s.leise} onClick={() => go('c1-wer-bietet-an')}>Als jemand anderes anbieten</button>}
      {provider?.kind === 'privat' && people.length > 0 && <button type="button" className={s.leise} onClick={suchen}>Zurück zu meinen Vorschlägen</button>}
      <TabBar active="aktivitaeten" provider />
    </div>
  );
}
