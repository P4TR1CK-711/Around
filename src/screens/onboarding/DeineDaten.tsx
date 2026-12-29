// A2b Deine Daten ändern (angemeldet oder als Beispielperson), ohne Passwort
import { Button } from '../../components/Button';
import { TextInput } from '../../components/form/Fields';
import { PhotoField } from '../../components/form/PhotoField';
import { useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { lenaDaten } from '../../lib/beispiel';
import { update, useStore } from '../../lib/store';
import { emailOrPhone, isEmail, name, phone, place } from '../../lib/validate';
import { useNav } from '../../nav';
import { setMyPhoto } from './flow';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Title } from './parts/Text';
import s from './KontoErstellen.module.css';

export const routes = { 'a2b-deine-daten': DeineDaten };

/** Handynummer und Ort einer Beispielperson bleiben bei ihr und landen nie im eigenen Konto. */
const extraKey = (persona: string) => `around-daten-${persona}`;
const extra = (persona: string): { phone?: string; ort?: string } => {
  try {
    return JSON.parse(sessionStorage.getItem(extraKey(persona)) ?? '{}');
  } catch {
    return {};
  }
};

export function DeineDaten() {
  const { go } = useNav();
  const { user, self, persona, people, provider, role } = useStore();
  // Bei Peter steht Sabine als „me“ in der Liste; nur bei ihr selbst zählt sie.
  const ich = !persona || persona === 'sabine' ? people.find((p) => p.me) : undefined;
  const own: { phone?: string; ort?: string } = persona ? { ...lenaDaten(), ...extra(persona) } : self;
  const f = useForm(
    { vorname: user.vorname, kontakt: user.kontakt, handy: own.phone || ich?.phone || '', ort: own.ort || ich?.ort || '' },
    {
      vorname: name,
      kontakt: emailOrPhone,
      handy: (x) => (x.trim() ? phone(self.cc, true)(x) : null),
      ort: (x) => (x.trim() || ich?.ort ? place(x) : null),
    },
    `daten-${persona}`,
  );
  const kontakt = f.values.kontakt.trim();
  const perMail = !kontakt || isEmail(kontakt);

  const save = () => f.submit((v) => {
    const vorname = v.vorname.trim(), ort = v.ort.trim();
    // Ist der Kontakt selbst die Nummer, gilt diese.
    const handy = isEmail(v.kontakt) ? v.handy.trim() : v.kontakt.trim();
    update((st) => ({
      user: { ...st.user, vorname, kontakt: v.kontakt.trim() },
      people: st.people.map((p) => (ich && p.id === ich.id ? { ...p, name: vorname, ort, phone: handy } : p)),
      ...(persona ? {} : { self: { ...st.self, vorname: st.self.vorname && vorname, ort, phone: handy } }),
    }));
    if (persona) sessionStorage.setItem(extraKey(persona), JSON.stringify({ phone: handy, ort }));
    toast('Gespeichert.');
    go('24-mein-konto-lena');
  });

  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label="Persönliche Daten" />
      <Title>Deine Daten</Title>
      <PhotoField photo={user.photo} name={f.values.vorname} onChange={setMyPhoto}>
        <p className={s.photoTitle}>Dein Foto (freiwillig)</p>
        <p className={s.photoHint}>Dieses Foto sehen die Menschen, die du einlädst.</p>
      </PhotoField>
      <TextInput {...f.field('vorname')} label="Dein Name" icon="user-6e6475-20" autoComplete="name" placeholder="z. B. Lena" />
      <TextInput
        {...f.field('kontakt')}
        label="E-Mail oder Handynummer"
        icon={perMail ? 'mail-6e6475-20' : 'phone-6e6475-20'}
        type="email"
        inputMode="email"
        autoComplete="username"
        placeholder="name@beispiel.de oder 0171 …"
        hint="Damit meldest du dich an."
      />
      {perMail && <TextInput {...f.field('handy')} label="Handynummer" optional icon="phone-6e6475-20" type="tel" inputMode="tel" autoComplete="tel" placeholder="0171 2345678" />}
      <TextInput {...f.field('ort')} label="Wohnort" optional={!ich?.ort} icon="pin-6e6475-20" autoComplete="address-level2" placeholder="z. B. 66424 Homburg" />
      {role === 'anbieter' && provider && <button type="button" className={s.textLink} onClick={() => go('c1b-anbieter-profil')}>Angaben zum Anbieter ändern</button>}
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={save}>Speichern</Button>
    </Screen>
  );
}
