// A7 Nachricht und Einverständnis
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Checkbox, TextInput } from '../../components/form/Fields';
import { useForm } from '../../components/form/useForm';
import { photoOf, userPhoto } from '../../lib/live';
import { addressOf, displayName, firstName, update, updatePerson, useStore, userName, type Person } from '../../lib/store';
import { text } from '../../lib/validate';
import { useNav } from '../../nav';
import { flowPerson, getFlow, hasConsent, markSent, sentInfo, setConsent, type Mode } from './flow';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Lead, Title } from './parts/Text';
import s from './EinverstaendnisEinholen.module.css';

export const routes = { 'a7-einverstaendnis-einholen': EinverstaendnisEinholen };

const linkName = (n: string) => firstName(n).toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') || 'du';

const message = (p: Person, mode: Mode, user: string) =>
  p.kontakt
    ? `Hallo ${addressOf(p)}! Ich habe dich bei AROUND gefunden. Darf ich dir ab und zu etwas ${p.ort ? `in ${p.ort}` : 'in deiner Nähe'} vorschlagen? Du entscheidest immer selbst. Liebe Grüße, ${user}`
    : mode === 'einladen'
    ? `Hallo ${addressOf(p)}! Ich möchte dir bei AROUND ab und zu etwas in deiner Nähe vorschlagen. Über den Link kannst du zusagen. Du brauchst keine App und kein Passwort. Liebe Grüße, ${user}`
    : `Hallo ${addressOf(p)}! Ich habe dich bei AROUND eingetragen. Ab und zu schlage ich dir etwas ${p.ort ? `in ${p.ort}` : 'in deiner Nähe'} vor. Du entscheidest immer selbst. Liebe Grüße, ${user}`;

export default function EinverstaendnisEinholen() {
  const { go } = useNav();
  const state = useStore();
  const p = flowPerson(state);
  const flow = getFlow();
  const mode: Mode = flow.id === p.id && flow.mode !== 'bearbeiten' ? flow.mode : sentInfo(p.id)?.mode ?? 'profil';
  const user = userName(state);
  const call = p.channel === 'Anruf';
  const first = firstName(p.name);
  const f = useForm({ text: message(p, mode, user) }, { text: text('eine Nachricht', 10, 400) }, `nachricht-${p.id}`);
  const [ok, setOk] = useState(() => hasConsent(p.id));
  const [tried, setTried] = useState(false);
  // Am Telefon zählt immer der Haken, sonst gäbe es keine Zustimmung.
  // Kontakte bei AROUND haben ihr Profil selbst und antworten auch selbst.
  const needsConsent = (mode === 'profil' && !p.kontakt) || call;
  const now = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

  const send = () => {
    setTried(true);
    f.submit(() => {
      if (needsConsent && !ok) return document.getElementById('consent')?.focus();
      updatePerson(p.id, { status: call ? 'dabei' : 'eingeladen' });
      update({ activeId: p.id });
      markSent(p.id, mode);
      go('a7b-einladung-gesendet');
    });
  };

  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label="Fast fertig" />
      <Title>{call ? `Ruf ${first} kurz an` : `Frag ${first}, ob es passt`}</Title>
      <Lead size={16}>{call ? 'Lies die Nachricht vor. Danach hakst du ab, dass es passt.' : `Genau so kommt deine Nachricht bei ${first} an.`}</Lead>
      <div className={s.to}>
        <div className={s.toPhoto} style={{ backgroundImage: `url("${photoOf(p)}")` }} />
        <p className={s.toName}>An {displayName(p)}</p>
      </div>
      <div className={s.chat}>
        <div className={s.row}>
          <div className={s.userPhoto} style={{ backgroundImage: `url("${userPhoto()}")` }} role="img" aria-label={`Foto von ${user}`} />
          <div className={s.bubble}>
            <p className={s.message}>{f.values.text}</p>
            {!call && (
              <div className={s.link}>
                <span className={s.linkIcon}><Icon name="link-b35f00-16" /></span>
                <p className={s.linkText}>{`around.app/ja/${linkName(p.name)}`}</p>
              </div>
            )}
            <p className={s.meta}>{`${user} · ${now}`}</p>
          </div>
        </div>
      </div>
      <TextInput {...f.field('text')} label="Text anpassen" rows={4} maxLength={400} counter />
      {needsConsent && (
        <Checkbox id="consent" checked={ok} onChange={(c) => { setOk(c); setConsent(p.id, c); }} error={tried && !ok ? (call ? 'Bitte bestätige das Einverständnis. Niemand wird ohne Zustimmung angemeldet.' : `Bitte sprich kurz mit ${addressOf(p)} und setz dann den Haken.`) : null}>
          {call ? `${first} weiß Bescheid und ist einverstanden, ${p.kontakt ? 'dass ich ab und zu etwas vorschlage' : 'dass ich dieses Profil anlege'}.` : `Ich habe mit ${addressOf(p)} kurz darüber gesprochen.`}
        </Checkbox>
      )}
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={send}>{call ? 'Ich habe angerufen' : `Per ${p.channel} senden`}</Button>
    </Screen>
  );
}
