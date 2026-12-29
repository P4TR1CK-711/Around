// A2 Konto erstellen (angemeldet: „Deine Daten“)
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Checkbox, TextInput, pickPhoto } from '../../components/form/Fields';
import { useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { kontoErstellen as d } from '../../data/onboarding/konto';
import { avatar } from '../../lib/live';
import { update, useStore } from '../../lib/store';
import { emailOrPhone, isEmail, name, password, phone } from '../../lib/validate';
import { useNav } from '../../nav';
import { konto, startFresh } from './flow';
import { Photo } from './parts/Photo';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Title } from './parts/Text';
import s from './KontoErstellen.module.css';

export const routes = { 'a2-konto-erstellen': KontoErstellen };

export default function KontoErstellen() {
  const { go } = useNav();
  const { user: stored, loggedIn, persona, self } = useStore();
  // Aus einer Beispielansicht heraus beginnt ein neues Konto leer.
  const fromPersona = !!persona && !loggedIn;
  const user = fromPersona ? { vorname: '', kontakt: '', photo: stored.photo.startsWith('data:') ? stored.photo : '' } : stored;
  // Angemeldet mit E-Mail und bekannter Handynummer: Die Nummer bekommt ein eigenes Feld.
  const mitHandy = loggedIn && isEmail(user.kontakt) && !!self.phone;
  const f = useForm<{ vorname: string; kontakt: string; passwort: string; handy: string }>(
    { vorname: user.vorname, kontakt: user.kontakt, passwort: '', handy: self.phone },
    loggedIn ? { vorname: name, kontakt: emailOrPhone, ...(mitHandy ? { handy: phone(self.cc, true) } : {}) } : { vorname: name, kontakt: emailOrPhone, passwort: password },
    loggedIn ? 'daten' : 'konto',
  );
  const [consent, setConsent] = useState(konto.consent);
  const [consentError, setConsentError] = useState(false);
  const kontakt = f.values.kontakt.trim();

  // Zurück vom Code oder von „Anmelden“: Passwort und Kontakt wieder eintragen.
  useEffect(() => {
    if (konto.passwort) f.set('passwort', konto.passwort);
    if (konto.prefill) f.set('kontakt', konto.prefill);
    konto.prefill = '';
  }, []);

  /** Zum Nachlesen: Das Passwort bleibt für den Rückweg im Arbeitsspeicher. */
  const lesen = (slug: string) => {
    konto.passwort = f.values.passwort;
    go(slug);
  };

  const submit = () => {
    setConsentError(!loggedIn && !consent);
    f.submit((v) => {
      if (!loggedIn && !consent) return document.getElementById('consent')?.focus();
      // Ein anderes Konto auf demselben Gerät beginnt leer, ohne Personen und Angebote des vorigen.
      if (fromPersona) startFresh();
      else if (!loggedIn && user.kontakt && user.kontakt.trim().toLowerCase() !== v.kontakt.trim().toLowerCase()) startFresh();
      update((st) => ({ user: { ...st.user, vorname: v.vorname.trim(), kontakt: v.kontakt.trim() } }));
      if (mitHandy) {
        update((st) => ({ self: { ...st.self, phone: v.handy.trim() }, people: st.people.map((x) => (x.me ? { ...x, phone: v.handy.trim() } : x)) }));
      }
      if (loggedIn) {
        toast('Deine Daten sind gespeichert.');
        return go('back');
      }
      konto.passwort = v.passwort;
      konto.consent = true;
      go(d.next.to);
    });
  };

  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label={loggedIn ? 'Persönliche Daten' : d.header} />
      <Title>{loggedIn ? 'Deine Daten' : d.title}</Title>
      <div className={s.photoRow}>
        <Photo src={user.photo || avatar(f.values.vorname.trim() || '+', '#fff1e0', '#a35500')} className={s.avatar} />
        <div className={s.photoText}>
          <p className={s.photoTitle}>Dein Foto (freiwillig)</p>
          <p className={s.photoHint}>Dieses Foto sehen die Menschen, die du einlädst.</p>
        </div>
        <button type="button" className={s.photoButton} onClick={() => pickPhoto((photo) => update((st) => ({ user: { ...st.user, photo } })), toast)}>
          {user.photo ? 'Ändern' : 'Wählen'}
        </button>
      </div>
      <TextInput {...f.field('vorname')} label="Vorname" icon="user-6e6475-20" autoComplete="given-name" placeholder="z. B. Lena" />
      <TextInput
        {...f.field('kontakt')}
        label="E-Mail oder Handynummer"
        icon={kontakt && !isEmail(kontakt) && /^[\d+\s(]/.test(kontakt) ? 'phone-6e6475-20' : 'mail-6e6475-20'}
        type="email"
        inputMode="email"
        autoComplete="username"
        placeholder="name@beispiel.de oder 0171 …"
        hint={loggedIn ? undefined : 'Damit meldest du dich später an.'}
      />
      {mitHandy && <TextInput {...f.field('handy')} label="Handynummer" icon="phone-6e6475-20" type="tel" inputMode="tel" autoComplete="tel" />}
      {!loggedIn && (
        <>
          <TextInput {...f.field('passwort')} label="Passwort" icon="lock-6e6475-20" type="password" autoComplete="new-password" placeholder="Mindestens 8 Zeichen" hint="Mindestens 8 Zeichen. Wird im Prototyp nicht gespeichert." />
          <Checkbox id="consent" checked={consent} onChange={(c) => { setConsent(c); konto.consent = c; if (c) setConsentError(false); }} error={consentError && !consent ? 'Bitte stimme den Nutzungsbedingungen zu, um fortzufahren.' : null}>
            {d.consent}
          </Checkbox>
          <p className={s.lesen}>
            <button type="button" className={s.textLink} onClick={() => lesen('nutzungsbedingungen')}>Nutzungsbedingungen</button>
            <button type="button" className={s.textLink} onClick={() => lesen('datenschutz')}>Datenschutz</button>
          </p>
        </>
      )}
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={submit}>{loggedIn ? 'Speichern' : d.next.label}</Button>
      {!loggedIn && (
        <div className={s.social}>
          {d.social.map((label) => (
            <button key={label} type="button" className={s.socialButton} onClick={() => toast(`${label} anmelden ist im Prototyp nicht verfügbar.`)}>{label}</button>
          ))}
        </div>
      )}
    </Screen>
  );
}
