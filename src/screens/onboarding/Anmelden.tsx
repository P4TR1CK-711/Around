// A3 Anmelden. Es gibt keinen Server: Geprüft wird gegen das Konto in diesem Browser.
import { useState } from 'react';
import { Button } from '../../components/Button';
import { TextInput } from '../../components/form/Fields';
import { useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { anmelden as d } from '../../data/onboarding/konto';
import { restoreOwn } from '../../lib/personas';
import { activePerson, getState, update, useStore, userName } from '../../lib/store';
import { emailOrPhone, isEmail, parsePhone, required } from '../../lib/validate';
import { useNav } from '../../nav';
import { konto } from './flow';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Title } from './parts/Text';
import s from './Anmelden.module.css';

export const routes = { 'a3-anmelden': Anmelden };

/** E-Mail ohne Groß-/Kleinschreibung, Nummern in einheitlicher Form. */
const normal = (v: string) => {
  const t = v.trim();
  if (isEmail(t)) return t.toLowerCase();
  const p = parsePhone(t);
  return p.ok ? p.e164 : t;
};

export default function Anmelden() {
  const { go } = useNav();
  const { user, persona } = useStore();
  const f = useForm({ kontakt: persona ? '' : user.kontakt, passwort: '' }, { kontakt: emailOrPhone, passwort: required('dein Passwort') }, 'anmelden');
  /** Zuletzt eingegebener Kontakt, zu dem es kein Konto gibt */
  const [unknown, setUnknown] = useState('');
  const notFound = !!unknown && unknown === f.values.kontakt;

  const login = () => f.submit((v) => {
    const same = (k: string) => !!k && normal(v.kontakt) === normal(k);
    // In eine Beispielperson meldet man sich nie an; das eigene Konto liegt dann in der Sicherung.
    const current = !getState().persona && same(getState().user.kontakt);
    if (current || restoreOwn(same)) {
      const { role, provider } = getState();
      update({ loggedIn: true, loggedOut: false });
      toast(`Willkommen zurück, ${userName()}`);
      if (role === 'anbieter' && provider) return go('13-verein-uebersicht');
      // Ohne Person zuerst jemanden anlegen, ohne Interessen zuerst das Profil füllen.
      if (!getState().people.length) return go('03-person-waehlen');
      return go(activePerson().interests.length ? '05-swipen' : '04a-was-kann-rolf');
    }
    f.set('kontakt', v.kontakt); // Eingabe behalten, falls man zurückkommt
    setUnknown(v.kontakt);
  });

  const create = () => {
    konto.prefill = f.values.kontakt.trim();
    update({ loggedIn: false });
    go('a2-konto-erstellen');
  };

  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label={d.header} />
      <Title>{d.title}</Title>
      <TextInput {...f.field('kontakt')} label="E-Mail oder Handynummer" icon="mail-6e6475-20-2" type="email" inputMode="email" autoComplete="username" placeholder="name@beispiel.de oder 0171 …" />
      <TextInput {...f.field('passwort')} label="Passwort" icon="lock-6e6475-20-2" type="password" autoComplete="current-password" placeholder="Dein Passwort" />
      <button type="button" className={s.forgot} onClick={() => toast('Wir würden dir jetzt einen Link zum Zurücksetzen schicken (im Prototyp nicht aktiv).')}>{d.forgot}</button>
      {notFound && (
        <div className={s.unknown}>
          <p className={s.unknownText} role="alert">Zu diesen Daten gibt es hier noch kein Konto.</p>
          <Button kind="secondary" onClick={create}>Konto erstellen</Button>
          <Button kind="secondary" onClick={() => go('p1-personas')}>Beispielpersonen ansehen</Button>
        </div>
      )}
      <div className={s.tip}>
        <p className={s.tipTitle}>{d.tip.title}</p>
        <p className={s.tipText}>{d.tip.text}</p>
      </div>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={login}>{d.next}</Button>
      {!notFound && <button type="button" className={`${s.forgot} ${s.demo}`} onClick={() => go('p1-personas')}>Beispielpersonen ansehen</button>}
    </Screen>
  );
}
