// Detailseite für jedes Angebot (angebot-<id>)
import { useState, type ComponentType } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Sterne } from '../../components/Sterne';
import { Tap } from '../../components/Tap';
import { agesText, allOffers, contactFor, dateOf, longDate, monthlyPay, offerById, reasonFor, timeText, whenText, withKm } from '../../lib/offers';
import { isPast, statusText } from '../../lib/status';
import { activePerson, displayName, firstName, toggleSaved, updateProposal, useStore } from '../../lib/store';
import { toast } from '../../components/Toast';
import { minijobLimit } from '../../lib/validate';
import { sameDayText } from '../vorschlag/parts/sameDay';
import { useNav } from '../../nav';
import { accept, direct, grownUpFor, inviteAlong, isJob, jobStand, kidsNote, needsParents } from './accept';
import { pillsOf } from './pills';
import { spokenText, Vorlesen } from './Vorlesen';
import s from './OfferDetail.module.css';

/** Ohne `id` wird das gerade gewählte Angebot gezeigt (selbst veröffentlichte Angebote). */
function OfferDetail({ id }: { id?: string }) {
  const state = useStore();
  const { go } = useNav();
  const [frage, setFrage] = useState(false);
  const [melden, setMelden] = useState(false);
  const o = offerById(id ?? state.offerId, state);
  const p = activePerson(state);
  const back = <Tap className={s.back} to="back" label="Zurück"><Icon name="chevl-33213f-22" /></Tap>;

  if (!o || !p.id) {
    return (
      <div className={s.root}>
        {back}
        <p className={s.text}>{o ? 'Wähle zuerst aus, für wen du suchst.' : 'Dieses Angebot gibt es gerade nicht.'}</p>
        <Button kind="primary" to="05-swipen">Zu den Vorschlägen</Button>
      </div>
    );
  }

  const proposal = state.proposals.find((x) => x.personId === p.id && x.offerId === o.id);
  // Gibt es schon einen Vorschlag, gilt sein Termin
  const d = proposal?.date ?? dateOf(o);
  const month = monthlyPay(o);
  const contact = contactFor(o);
  const work = isJob(o);
  const saved = (state.saved[p.id] ?? []).includes(o.id);
  const facts = [
    { icon: 'cal-b35f00-20', label: 'Wann', value: d ? `${longDate(d)}${o.time ? ` · ${timeText(o)}` : ''}` : whenText(o, proposal?.date) },
    { icon: 'pin-b35f00-20', label: 'Wo', value: withKm(proposal?.status === 'zugesagt' && o.address ? o.address : o.place, o) },
    o.category === 'ehrenamt'
      ? { icon: 'euro-b35f00-20', label: 'Vergütung', value: `Ehrenamtlich, ohne Bezahlung${o.price.includes('Fahrtkosten') ? '. Fahrtkosten werden erstattet' : ''}` }
      : { icon: 'euro-b35f00-20', label: work ? 'Lohn' : 'Kosten', value: o.price },
    ...(month ? [{ icon: 'euro-b35f00-20', label: 'Verdienst im Monat', value: month }] : []),
    ...(work ? [
      { icon: 'info-b35f00-20', label: 'Minijob', value: `Bis ${minijobLimit()} € im Monat bleibt es ein Minijob.` },
      { icon: 'check-b35f00-20', label: 'Versicherung', value: 'Über den Betrieb unfallversichert.' },
    ] : []),
    ...(o.category === 'ehrenamt' ? [{ icon: 'check-b35f00-20', label: 'Versicherung', value: 'Frag den Verein, wie du versichert bist.' }] : []),
    ...(o.ages ? [{ icon: 'smile-b35f00-18', label: 'Alter', value: agesText(o)! }] : []),
    ...(work && needsParents(p) && !o.needs.includes('Einverständnis') ? [{ icon: 'users-b35f00-16', label: 'Eltern', value: 'Mit Einverständnis der Eltern' }] : []),
    ...(o.category === 'kinder' && !work ? [{ icon: 'shield-b35f00-20', label: 'Sicherheit', value: 'Geprüfter Anbieter mit Führungszeugnis der Betreuenden.' }] : []),
    { icon: 'info-b35f00-20', label: 'Voraussetzungen', value: o.needs },
    ...(o.ride ? [{ icon: 'car-b35f00-18', label: 'Fahrdienst', value: 'Abholen und Heimbringen ist möglich.' }] : []),
    { icon: 'users-b35f00-16', label: 'Fragen vorab', value: o.own ? `${o.org}\nNachricht über AROUND` : `${contact.name}\nTelefon ${contact.phone} (Beispielnummer)` },
  ];
  const status = proposal && (work && p.kids && proposal.status === 'zugesagt' ? jobStand(p) : `${statusText(proposal, p)}${p.kids && proposal.status === 'zugesagt' ? `. ${kidsNote(p)}` : ''}`);
  // Nach einem Nein darf man das Angebot erneut vorschlagen
  const again = !proposal || proposal.status === 'abgesagt';
  const active = proposal?.status === 'zugesagt' && !isPast(d);
  const job = direct(p) && work;
  const overlap = p.me && !proposal ? sameDayText(state, p, d, o.id) : '';
  const along = grownUpFor(o, state);
  const cancel = () => {
    updateProposal(proposal!.id, { status: 'abgesagt', cancelled: true });
    setFrage(false);
  };
  const yes = () => {
    accept(p, o, go);
    // Für Jung und Alt: gleich fragen, wer mitkommt
    if (direct(p) && !(p.kids && grownUpFor(o, state))) go('16-deine-naechsten-aktivitaeten');
  };

  return (
    <div className={s.root}>
      {back}
      <div className={s.photo} style={{ background: `url("${o.photo}") center / cover no-repeat` }} />
      <div className={s.pills}>
        {pillsOf(o).map((t) => <span key={t} className={s.pill}>{t}</span>)}
      </div>
      <div>
        <h1 className={s.title}>{o.title}</h1>
        <p className={s.org}>{o.org}</p>
        <div className={s.vertrauen}>
          <Sterne offer={o} lang />
          {o.geprueft && <span className={s.siegel}><span><Icon name="shield-5b3fa8-18" /></span>Geprüfter Anbieter</span>}
        </div>
      </div>
      <div className={s.tools}>
        <Vorlesen text={spokenText(o, { when: whenText(o, proposal?.date) })} />
        <button type="button" className={s.merken} aria-pressed={saved} onClick={() => { toggleSaved(p.id, o.id); toast(saved ? 'Nicht mehr gemerkt.' : 'Gemerkt. Du findest es unter „Termine“.'); }}>
          <svg aria-hidden viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z" /></svg>
          {saved ? 'Gemerkt' : 'Merken'}
        </button>
      </div>
      <dl className={s.facts}>
        {facts.map((f) => (
          <div key={f.label} className={s.fact}>
            <span className={s.factIcon}><Icon name={f.icon} /></span>
            <div>
              <dt className={s.label}>{f.label}</dt>
              <dd className={s.value}>{f.value}</dd>
            </div>
          </div>
        ))}
      </dl>
      <div>
        <h2 className={s.heading}>Worum geht’s</h2>
        <p className={s.text}>{o.about}</p>
      </div>
      <div className={s.match}>
        <p className={s.matchLabel}>{p.me ? 'Passt zu dir' : `Passt zu ${firstName(p.name)}`}</p>
        <p className={s.text}>{reasonFor(p, o)}</p>
      </div>
      <div>
        <h2 className={s.heading}>Bewertungen</h2>
        <p className={s.text}><Sterne offer={o} lang /></p>
        {proposal?.stars && <p className={s.text}>{p.me ? 'Du hast' : `${displayName(p)} hat`} {proposal.stars === 1 ? 'einen Stern' : `${proposal.stars} Sterne`} vergeben.</p>}
        <p className={s.hinweis}>Bewerten kann nur, wer dabei war. Öffentlich sind nur die Sterne, ohne Namen.{o.own ? '' : ' Beispieldaten.'}</p>
      </div>
      <div className={s.spacer} />
      {overlap && <p className={s.note}>{overlap}</p>}
      {status && <p className={s.status} role="status">{status}</p>}
      {proposal?.status === 'zugesagt' && p.kids && p.note?.trim() && <p className={s.note}>Das erfährt der Anbieter: „{p.note.trim()}“</p>}
      {active && p.kids && along && <Button kind="primary" onClick={() => inviteAlong(along, o, go)}>{`${displayName(along)} dazu einladen`}</Button>}
      {active && (frage ? (
        <>
          <p className={s.question}>Wirklich absagen? {p.me || p.kids ? 'Der Anbieter bekommt Bescheid.' : `${displayName(p)} und der Anbieter bekommen Bescheid.`}</p>
          <Button kind="secondary" onClick={() => setFrage(false)}>Nein, behalten</Button>
          <Button kind="secondary" onClick={cancel}>Ja, absagen</Button>
        </>
      ) : (
        <Button kind="secondary" onClick={() => setFrage(true)}>Absagen</Button>
      ))}
      {again && (
        <>
          <Button kind="primary" onClick={yes}>{job ? 'Interesse melden' : p.me ? 'Ich bin dabei' : p.kids ? `${firstName(p.name)} anmelden` : `Für ${firstName(p.name)} vorschlagen`}</Button>
          {job && <p className={s.small}>Unverbindlich. Vor dem ersten Einsatz sprecht ihr miteinander.</p>}
        </>
      )}
      {melden ? (
        <div className={s.melden} role="group" aria-label="Warum meldest du das Angebot?">
          <p className={s.question}>Was ist das Problem?</p>
          {['Die Angaben stimmen nicht', 'Wirkt nicht seriös', 'Unpassender Inhalt'].map((r) => (
            <Button key={r} kind="secondary" onClick={() => { setMelden(false); toast('Danke. Wir sehen uns das Angebot an.'); }}>{r}</Button>
          ))}
          <button type="button" className={s.quiet} onClick={() => setMelden(false)}>Abbrechen</button>
        </div>
      ) : (
        <button type="button" className={s.quiet} onClick={() => setMelden(true)}>Angebot melden</button>
      )}
    </div>
  );
}

const page = (id?: string): ComponentType => () => <OfferDetail id={id} />;

export const routes: Record<string, ComponentType> = {
  ...Object.fromEntries(allOffers().map((o) => [`angebot-${o.id}`, page(o.id)])),
  'angebot-neu': page(),
  // alte Links
  '06-aktivitaet-im-detail': page('a01'),
  'b8-wanderung-im-detail': page('a04'),
  '20-details-repair-cafe': page('a02'),
  '21-details-platzwart-hilfe': page('j01'),
  '22-details-wanderpate': page('e01'),
  '23-details-bingo-abend': page('a03'),
};
