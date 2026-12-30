// C1b Anbieter anmelden: Felder je nach Art
import { anbieterDaten } from '../../lib/beispiel';
import { Button } from '../../components/Button';
import { PhoneInput, TextInput } from '../../components/form/Fields';
import { dependsOn, useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { getState, update, type ProviderKind } from '../../lib/store';
import { email, name, phone, place, text, type Rule } from '../../lib/validate';
import { PLUS, preis } from '../../data/angebote/preise';
import { useNav } from '../../nav';
import { chosenKind, SIGNUP_KEY } from './parts/offer';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Lead } from './parts/Text';
import s from './C1bAnbieterProfil.module.css';

export const routes = { 'c1b-anbieter-profil': C1bAnbieterProfil };

/** Registernummer ist freiwillig: „VR 1234“ oder nur die Ziffern. */
const registerNr = (prefix: RegExp, example: string): Rule => (v) =>
  !v.trim() || (prefix.test(v.trim()) && /^\D*\d{2,6}$/.test(v.trim())) ? null : `Bitte 2 bis 6 Ziffern eingeben, z. B. „${example}“.`;

const fullName: Rule = (v) => name(v) ?? (/\S\s+\S/.test(v.trim()) ? null : 'Bitte gib Vor- und Nachnamen ein.');

const texts = {
  privat: { header: 'Als Privatperson', title: 'Kurz zu dir', lead: 'Deine Adresse sehen andere erst nach einer Zusage.' },
  verein: { header: 'Schritt 1 von 3 · Verein', title: 'Euren Verein anmelden', lead: 'Diese Angaben prüfen wir, bevor Angebote online gehen.' },
  firma: { header: 'Schritt 1 von 3 · Unternehmen', title: 'Euer Unternehmen anmelden', lead: 'Diese Angaben prüfen wir, bevor Anzeigen online gehen.' },
  kommune: { header: 'Schritt 1 von 3 · Gemeinde', title: 'Eure Gemeinde anmelden', lead: 'Diese Angaben prüfen wir, bevor Angebote online gehen.' },
};

export default function C1bAnbieterProfil() {
  const { go } = useNav();
  const kind: ProviderKind = chosenKind();
  const { provider, user, self } = getState();
  const old = provider?.kind === kind ? provider : null;
  const privat = kind === 'privat', verein = kind === 'verein', kommune = kind === 'kommune';
  const vor = anbieterDaten(kind);
  // Auf der Preisseite gewählt: wird mit dieser Anmeldung gebucht.
  const buchen = privat && sessionStorage.getItem(SIGNUP_KEY) === PLUS;
  const f = useForm(
    {
      name: old?.name ?? (privat ? user.vorname : vor.name ?? ''),
      register: old?.register ?? vor.register ?? '',
      contact: old?.contact ?? vor.contact ?? '',
      email: old?.email ?? (user.kontakt.includes('@') ? user.kontakt : ''),
      phone: old?.phone ?? (vor.phone || (privat ? self.phone : '')),
      cc: old?.cc ?? '49',
      ort: old?.ort ?? (vor.ort || (privat ? self.ort : '')),
    },
    {
      name: privat ? fullName : text(kommune ? 'den Namen der Gemeinde' : verein ? 'den Vereinsnamen' : 'den Firmennamen', verein || kommune ? 3 : 2, 80),
      // Bei Gemeinden steht im Feld `register` der Fachbereich.
      ...(privat ? {} : { register: kommune ? text('den Fachbereich', 3, 60) : verein ? registerNr(/^(VR)?\s*\d/i, 'VR 1234') : registerNr(/^(HR[AB])?\s*\d/i, 'HRB 12345'), contact: name, email }),
      phone: dependsOn((v) => phone(v.cc)),
      ort: place,
    },
    `anbieter-${kind}`,
  );
  const submit = () =>
    f.submit((v) => {
      const nr = v.register.trim();
      const firma = v.name.trim();
      const register = kommune ? nr : privat || !nr ? '' : /^\d/.test(nr) ? `${verein ? 'VR' : 'HRB'} ${nr}` : nr.toUpperCase();
      // Nur ein neuer Name oder eine neue Registernummer startet die Prüfung neu.
      const geaendert = !!old && (old.name !== firma || old.register !== register);
      const geprueft = !!old?.verified && !geaendert;
      update((st) => ({
        role: 'anbieter',
        // Angebote dieser Art ziehen mit um, wenn sich der Name ändert.
        published: st.published.map((o) => (o.kind === kind ? { ...o, org: firma, online: geprueft } : o)),
        provider: {
          kind,
          name: firma,
          register,
          contact: (privat ? v.name : v.contact).trim(),
          email: v.email.trim(),
          phone: v.phone.trim(),
          cc: v.cc,
          ort: v.ort.trim(),
          plan: buchen ? PLUS : old?.plan ?? '',
          verified: geprueft,
        },
      }));
      sessionStorage.removeItem(SIGNUP_KEY);
      if (buchen) toast(`${PLUS} ist gebucht (Beispiel, es wird nichts berechnet).`);
      else if (geaendert) toast(`Name oder ${kommune ? 'Fachbereich' : 'Registernummer'} geändert: Die Prüfung beginnt neu.`);
      else if (geprueft) toast('Gespeichert.');
      go(privat || geprueft ? '13-verein-uebersicht' : 'e1-preise-fuer-anbieter');
    });
  const t = texts[kind];
  return (
    <ScreenFrame gap={12} top={54}>
      <StepHeader back="c1-wer-bietet-an" label={t.header} progress={privat ? undefined : { current: 1, total: 3 }} />
      <Heading size={26}>{t.title}</Heading>
      <Lead size={15}>{t.lead}</Lead>
      {buchen && <Lead size={15}>{`Mit „Weiter“ buchst du ${PLUS} (${preis.plus} pro Monat).`}</Lead>}
      <div className={s.fields}>
        <TextInput {...f.field('name')} placeholder={kommune ? 'z. B. Stadt Homburg' : undefined} hint={privat ? 'Andere sehen nur deinen Vornamen und den ersten Buchstaben des Nachnamens.' : undefined} label={privat ? 'Vor- und Nachname' : kommune ? 'Name der Gemeinde oder Stadt' : verein ? 'Vereinsname' : 'Firmenname'} autoComplete={privat ? 'name' : 'organization'} maxLength={80} />
        {!privat && (
          <>
            {kommune ? (
              <TextInput {...f.field('register')} label="Fachbereich" placeholder="z. B. Seniorenbüro" maxLength={60} />
            ) : (
              <TextInput {...f.field('register')} label={verein ? 'Vereinsregister-Nr.' : 'Handelsregister-Nr.'} optional placeholder={verein ? 'VR 1234' : 'HRB 12345'} hint={verein ? 'Kein e.V.? Dann leer lassen.' : 'Kleinbetrieb? Dann leer lassen.'} maxLength={12} />
            )}
            <TextInput {...f.field('contact')} label="Ansprechperson" autoComplete="name" placeholder="Vor- und Nachname" />
            <TextInput {...f.field('email')} label={kommune ? 'Dienstliche E-Mail' : 'E-Mail'} hint={kommune ? 'Deine E-Mail aus dem Rathaus.' : undefined} type="email" inputMode="email" autoComplete="email" />
          </>
        )}
        <PhoneInput {...f.field('phone')} label="Telefon" cc={f.values.cc} onCc={(cc) => f.set('cc', cc)} placeholder={privat ? undefined : '06841 12345'} />
        <TextInput {...f.field('ort')} label="Ort" icon="pin-6e6475-20" placeholder="z. B. 66424 Homburg" hint={privat ? 'Die genaue Adresse wird erst nach einer Zusage gezeigt.' : undefined} />
      </div>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={submit}>Weiter</Button>
    </ScreenFrame>
  );
}
