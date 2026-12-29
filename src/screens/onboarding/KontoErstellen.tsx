// A2 Konto erstellen (geändert wird in a2b „Deine Daten“)
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Checkbox, TextInput } from '../../components/form/Fields';
import { PhotoField } from '../../components/form/PhotoField';
import { useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { kontoErstellen as d } from '../../data/onboarding/konto';
import { update, useStore } from '../../lib/store';
import { emailOrPhone, isEmail, name, password } from '../../lib/validate';
import { useNav } from '../../nav';
import { DeineDaten } from './DeineDaten';
import { konto, setMyPhoto, startFresh } from './flow';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Title } from './parts/Text';
import s from './KontoErstellen.module.css';

export const routes = { 'a2-konto-erstellen': KontoErstellen };

export default function KontoErstellen() {
  // Angemeldet (z. B. „Zurück“ nach dem Code) wird nichts neu erstellt, sondern geändert.
  return useStore().loggedIn ? <DeineDaten /> : <Registrieren />;
}

function Registrieren() {
  const { go } = useNav();
  const { user: stored, persona } = useStore();
  // Aus einer Beispielansicht heraus beginnt ein neues Konto leer.
  const fromPersona = !!persona;
  const user = fromPersona ? { vorname: '', kontakt: '', photo: stored.photo.startsWith('data:') ? stored.photo : '' } : stored;
  const f = useForm<{ vorname: string; kontakt: string; passwort: string }>(
    { vorname: user.vorname, kontakt: user.kontakt, passwort: '' },
    { vorname: name, kontakt: emailOrPhone, passwort: password },
    'konto',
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
    setConsentError(!consent);
    f.submit((v) => {
      if (!consent) return document.getElementById('consent')?.focus();
      // Ein anderes Konto auf demselben Gerät beginnt leer, ohne Personen und Angebote des vorigen.
      if (fromPersona) startFresh();
      else if (user.kontakt && user.kontakt.trim().toLowerCase() !== v.kontakt.trim().toLowerCase()) startFresh();
      update((st) => ({ user: { ...st.user, vorname: v.vorname.trim(), kontakt: v.kontakt.trim() } }));
      konto.passwort = v.passwort;
      konto.consent = true;
      go(d.next.to);
    });
  };

  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label={d.header} />
      <Title>{d.title}</Title>
      <PhotoField photo={user.photo} name={f.values.vorname} onChange={setMyPhoto}>
        <p className={s.photoTitle}>Dein Foto (freiwillig)</p>
        <p className={s.photoHint}>Dieses Foto sehen die Menschen, die du einlädst.</p>
      </PhotoField>
      <TextInput {...f.field('vorname')} label="Vorname" icon="user-6e6475-20" autoComplete="given-name" placeholder="z. B. Lena" />
      <TextInput
        {...f.field('kontakt')}
        label="E-Mail oder Handynummer"
        icon={kontakt && !isEmail(kontakt) && /^[\d+\s(]/.test(kontakt) ? 'phone-6e6475-20' : 'mail-6e6475-20'}
        type="email"
        inputMode="email"
        autoComplete="username"
        placeholder="name@beispiel.de oder 0171 …"
        hint="Damit meldest du dich später an."
      />
      <TextInput {...f.field('passwort')} label="Passwort" icon="lock-6e6475-20" type="password" autoComplete="new-password" placeholder="Mindestens 8 Zeichen" hint="Mindestens 8 Zeichen. Wird im Prototyp nicht gespeichert." />
      <Checkbox id="consent" checked={consent} onChange={(c) => { setConsent(c); konto.consent = c; if (c) setConsentError(false); }} error={consentError && !consent ? 'Bitte stimme den Nutzungsbedingungen zu, um fortzufahren.' : null}>
        {d.consent}
      </Checkbox>
      <p className={s.lesen}>
        <button type="button" className={s.textLink} onClick={() => lesen('nutzungsbedingungen')}>Nutzungsbedingungen</button>
        <button type="button" className={s.textLink} onClick={() => lesen('datenschutz')}>Datenschutz</button>
      </p>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={submit}>{d.next.label}</Button>
      <div className={s.social}>
        {d.social.map((label) => (
          <button key={label} type="button" className={s.socialButton} onClick={() => toast(`${label} anmelden ist im Prototyp nicht verfügbar.`)}>{label}</button>
        ))}
      </div>
    </Screen>
  );
}
