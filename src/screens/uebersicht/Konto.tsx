// 24 Mein Konto
import { useState, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { TabBar } from '../../components/TabBar';
import { Tap } from '../../components/Tap';
import { toast } from '../../components/Toast';
import { pickPhoto, Switch } from '../../components/form/Fields';
import { clearDrafts } from '../../components/form/useForm';
import { photoOf, userPhoto } from '../../lib/live';
import { clearOwn } from '../../lib/personas';
import { activePerson, displayName, firstName, reset, update, userName, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { datenschutz } from '../../data/onboarding/rechtliches';
import { Lesbarkeit } from '../onboarding/parts/Lesbarkeit';
import { setMyPhoto } from '../onboarding/flow';
import { waehle } from './parts/daten';
import s from './Konto.module.css';

export const routes = { '24-mein-konto-lena': Konto };

const NOTIFY_KEY = 'around-benachrichtigungen';
const hinweise = [
  { id: 'erinnerung', label: 'Erinnerung am Vortag' },
  { id: 'antwort', label: 'Rückmeldungen auf Vorschläge' },
  { id: 'neu', label: 'Neue Angebote in der Nähe' },
];
const loadNotify = (): Record<string, boolean> => {
  const standard = { erinnerung: true, antwort: true, neu: false };
  try {
    return { ...standard, ...(JSON.parse(localStorage.getItem(NOTIFY_KEY) ?? '{}') as Record<string, boolean>) };
  } catch {
    return standard;
  }
};

type Row = { icon: string; title: string; sub: string; to?: string; tun?: () => void; inhalt?: ReactNode };

export default function Konto() {
  const { go } = useNav();
  const state = useStore();
  const { user, role, persona, provider, people, self } = state;
  const [offen, setOffen] = useState('');
  const [frage, setFrage] = useState<'' | 'abmelden' | 'loeschen'>('');
  const [notify, setNotify] = useState(loadNotify);
  const person = activePerson(state);
  const ich = people.find((p) => p.me);
  const verknuepft = people.filter((p) => !p.me).map(displayName).join(', ');

  const schalte = (id: string, v: boolean) => {
    const next = { ...notify, [id]: v };
    setNotify(next);
    localStorage.setItem(NOTIFY_KEY, JSON.stringify(next));
  };
  const foto = () => pickPhoto((photo) => { setMyPhoto(photo); toast('Foto übernommen.'); }, toast, { shape: 'rund' });
  const fotoText = user.photo ? 'Foto ändern' : 'Foto hinzufügen';
  const abmelden = () => {
    update({ loggedIn: false, loggedOut: true });
    go('a1-start', 'dissolve');
  };
  const loeschen = () => {
    reset();
    update({ loggedOut: true });
    clearDrafts();
    clearOwn();
    [NOTIFY_KEY, 'around-einladungen'].forEach((k) => localStorage.removeItem(k));
    ['around-selbst', 'around-anbieter-art'].forEach((k) => sessionStorage.removeItem(k));
    toast('Alle Eingaben wurden gelöscht.');
    go('a1-start', 'dissolve');
  };

  const rolle: Row = { icon: 'user-b35f00-20', title: 'Rolle wechseln', sub: 'Für dich, andere oder als Anbieter', to: '02-rolle-waehlen' };
  const beispiele: Row = { icon: 'users-b35f00-20', title: persona ? 'Beispielperson wechseln' : 'Beispielpersonen ansehen', sub: 'AROUND aus fünf Blickwinkeln', to: 'p1-personas' };
  const empfaenger = role === 'empfaenger';
  const rollenZeilen: Record<typeof role, Row[]> = {
    empfaenger: [{ icon: 'sparkles-b35f00-20', title: 'Deine Vorschläge', sub: `Von ${userName(state)}`, to: 'r1-fuer-mich' }],
    angehoerige: [
      { icon: 'sparkles-b35f00-20', title: 'Interessen & Umkreis', sub: !person.id ? 'Noch keine Person angelegt' : `Für ${person.me ? 'dich' : displayName(person)}`, to: person.id ? '04-was-passt-zu-rolf' : 'a5-wen-unterstuetzt-du' },
      { icon: 'users-b35f00-20', title: 'Verknüpfte Personen', sub: verknuepft || 'Noch niemand verknüpft', to: '15-deine-kontakte' },
    ],
    selbst: [
      {
        icon: 'sparkles-b35f00-20', title: 'Interessen & Umkreis', sub: 'Für dich',
        tun: () => {
          if (!ich) return go('b3-ueber-mich');
          update((st) => waehle(st, ich));
          go('04-was-passt-zu-rolf');
        },
      },
      { icon: 'users-b35f00-20', title: 'Vertrauensperson', sub: self.trustName || 'Noch niemand', to: 'b6-vertrauensperson' },
    ],
    anbieter: [
      { icon: 'building-b35f00-20', title: 'Anbieter-Profil', sub: provider?.name || 'Angaben zu deinem Angebot', to: provider ? 'c1b-anbieter-profil' : 'c1-wer-bietet-an' },
      { icon: 'euro-b35f00-18', title: 'Preise', sub: provider?.plan ? `Dein Plan: ${provider.plan}` : 'Was AROUND für Anbieter kostet', to: 'e1-preise-fuer-anbieter' },
    ],
  };
  const untertitel = { empfaenger: `Bekommt Vorschläge von ${userName(state)}`, angehoerige: 'Du suchst für andere aus', selbst: 'Du suchst für dich', anbieter: provider?.name || 'Anbieter' }[role];
  const hilfe = {
    empfaenger: 'Unter „Deine Vorschläge“ nimmst du an oder lehnst ab.',
    angehoerige: 'Wähle unter „Kontakte“ eine Person aus und sieh dir Vorschläge an.',
    selbst: 'Unter „Entdecken“ findest du Angebote in deiner Nähe.',
    anbieter: 'Deine Angebote verwaltest du in der Übersicht.',
  }[role];

  const sections: { title: string; rows: Row[] }[] = [
    {
      title: 'Dein Profil',
      // Wer nur Vorschläge bekommt, hat kein eigenes Konto und wechselt keine Rolle
      rows: empfaenger
        ? [...rollenZeilen[role], beispiele]
        : [
            { icon: 'user-b35f00-20', title: 'Persönliche Daten', sub: user.kontakt || 'Name und Kontaktdaten', to: 'a2b-deine-daten' },
            ...rollenZeilen[role],
            rolle,
            beispiele,
          ],
    },
    {
      title: 'Einstellungen',
      rows: [
        { icon: 'info-b35f00-20', title: 'Schrift und Vorlesen', sub: 'Größe, Vorlesen, Kontrast', inhalt: <Lesbarkeit flach /> },
        {
          icon: 'bell-b35f00-22', title: 'Benachrichtigungen', sub: 'Erinnerungen und Rückmeldungen',
          inhalt: hinweise.map((h) => (
            <div key={h.id} className={s.schalter}>
              <span>{h.label}</span>
              <Switch checked={notify[h.id]} onChange={(v) => schalte(h.id, v)} label={h.label} />
            </div>
          )),
        },
        { icon: 'shield-b35f00-20', title: 'Datenschutz', sub: 'Sichtbarkeit und Freigaben', inhalt: (
          <>
            <p>{datenschutz.kurz}</p>
            <button type="button" className={s.mehr} onClick={() => go('datenschutz')}>Datenschutz lesen</button>
          </>
        ) },
        { icon: 'info-b35f00-20', title: 'Hilfe & Kontakt', sub: 'Fragen rund um AROUND', inhalt: (
          <>
            <p>{hilfe}</p>
            <a className={s.anruf} href="tel:068112345">Anrufen: 0681 123 45</a>
            <p>(Beispielnummer)</p>
          </>
        ) },
      ],
    },
  ];

  return (
    <div className={`${s.root} ${role === 'anbieter' ? s.mitLeiste : ''}`}>
      <div className={s.head}>
        <div className={s.headRow}>
          <Tap className={s.back} to="back" label="Zurück"><Icon name="chevl-33213f-22" /></Tap>
          <p className={s.title}>Mein Konto</p>
        </div>
        <div className={s.profile}>
          {empfaenger ? (
            <div className={s.avatar} style={{ backgroundImage: `url("${photoOf(person)}")` }} />
          ) : (
            <button type="button" className={s.avatar} style={{ backgroundImage: `url("${userPhoto()}")` }} onClick={foto} aria-label={`Profilbild: ${fotoText}`}>
              <span className={s.kamera}><Icon name="camera-b35f00-16" /></span>
            </button>
          )}
          <div>
            <p className={s.name}>{empfaenger ? firstName(person.name) : user.vorname || userName(state)}</p>
            <p className={s.role}>{untertitel}</p>
          </div>
        </div>
        {!empfaenger && (
          <div className={s.fotoKnoepfe}>
            <button type="button" onClick={foto}>{fotoText}</button>
            {user.photo && <button type="button" onClick={() => { setMyPhoto(''); toast('Foto entfernt.'); }}>Foto entfernen</button>}
          </div>
        )}
      </div>
      <div className={s.body}>
        {sections.map((sec) => (
          <section key={sec.title} className={s.section}>
            <h2 className={s.sectionTitle}>{sec.title}</h2>
            <div className={s.card}>
              {sec.rows.map((r) => (
                <div key={r.title} className={s.eintrag}>
                  <button type="button" className={s.row} aria-expanded={r.inhalt ? offen === r.title : undefined} onClick={() => (r.tun ? r.tun() : r.to ? go(r.to) : setOffen(offen === r.title ? '' : r.title))}>
                    <span className={s.iconBox}><Icon name={r.icon} /></span>
                    <span className={s.rowText}>
                      <span className={s.rowTitle}>{r.title}</span>
                      <span className={s.rowSub}>{r.sub}</span>
                    </span>
                    <span className={s.chevron}><Icon name={r.inhalt && offen === r.title ? 'chevu-6e6475-22' : r.inhalt ? 'chevd-6e6475-22' : 'chevr-6e6475-20'} /></span>
                  </button>
                  {r.inhalt && offen === r.title && <div className={s.inhalt}>{r.inhalt}</div>}
                </div>
              ))}
            </div>
          </section>
        ))}
        {frage === 'abmelden' ? (
          <div className={`${s.frage} ${s.frageRuhig}`}>
            <p>Abmelden? Deine Daten bleiben auf diesem Gerät gespeichert.</p>
            <div className={s.frageKnoepfe}>
              <button type="button" className={s.logout} onClick={() => setFrage('')}>Abbrechen</button>
              <button type="button" className={s.logout} onClick={abmelden}>Ja, abmelden</button>
            </div>
          </div>
        ) : (
          <button type="button" className={s.logout} onClick={() => setFrage('abmelden')}>Abmelden</button>
        )}
        <div className={s.gefahrenzone}>
          {frage === 'loeschen' ? (
            <div className={s.frage}>
              <p>Wirklich alle Eingaben löschen? Das lässt sich nicht rückgängig machen.</p>
              <div className={s.frageKnoepfe}>
                <button type="button" className={s.logout} onClick={() => setFrage('')}>Abbrechen</button>
                <button type="button" className={s.loeschen} onClick={loeschen}>Ja, löschen</button>
              </div>
            </div>
          ) : (
            <button type="button" className={s.alles} onClick={() => setFrage('loeschen')}>Alle Eingaben löschen</button>
          )}
        </div>
      </div>
      {role === 'anbieter' && <TabBar provider active="konto" />}
    </div>
  );
}
