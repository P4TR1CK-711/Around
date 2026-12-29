// A7b Einladung gesendet: deine Ansicht, während die Antwort aussteht
import { Button } from '../../components/Button';
import { photoOf } from '../../lib/live';
import { displayName, firstName, update, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { flowPerson, resetFlow, sentInfo } from './flow';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Lead, Title } from './parts/Text';
import s from './EinladungGesendet.module.css';

export const routes = { 'a7b-einladung-gesendet': EinladungGesendet };

export default function EinladungGesendet() {
  const { go } = useNav();
  const state = useStore();
  const p = flowPerson(state);
  const first = firstName(p.name);
  const sent = sentInfo(p.id);
  const call = p.channel === 'Anruf';
  const time = sent && new Date(sent.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const no = p.status === 'abgelehnt';
  const yes = p.status === 'dabei';
  const draft = p.status === 'entwurf';

  const title = yes
    ? `${displayName(p)} ist dabei!`
    : no
      ? `${displayName(p)} möchte lieber nicht`
      : draft
        ? `Noch nichts an ${displayName(p)} gesendet`
        : `Einladung an ${displayName(p)} ist unterwegs`;

  const to = (slug: string) => {
    update({ activeId: p.id });
    go(slug);
  };

  return (
    <Screen variant="flow" gap={14}>
      <StepHeader to="back" label="Einladung" />
      <div className={s.photo} style={{ backgroundImage: `url("${photoOf(p)}")` }} />
      <Title>{title}</Title>
      {!draft && (
        <ul className={s.list} aria-label="Stand der Einladung">
          <li className={s.done}>
            <span aria-hidden className={s.dot}>✓</span>
            {`${call ? 'Angerufen' : 'Gesendet'}${time ? ` um ${time} Uhr` : ''}${call ? '' : ` per ${p.channel}`}`}
          </li>
          <li className={yes ? s.done : s.open} role="status">
            <span aria-hidden className={s.dot}>{yes ? '✓' : no ? '✕' : '…'}</span>
            {yes ? (call ? 'Zustimmung am Telefon, von dir bestätigt' : `${first} ist dabei`) : no ? `${first} möchte lieber nicht` : 'Antwort steht aus'}
          </li>
        </ul>
      )}
      <Lead size={16}>
        {no
          ? `Das ist völlig in Ordnung. ${first} entscheidet selbst, und es wird nichts verschickt. Vielleicht passt es ein anderes Mal.`
          : yes
            ? `Wie schön! Jetzt kannst du Passendes für ${first} aussuchen.`
            : p.kontakt ? `Du musst nicht warten: Das Profil von ${first} gibt es schon, du kannst gleich stöbern.` : 'Du musst nicht warten: Du kannst schon Interessen angeben und stöbern.'}
      </Lead>
      <Spacer />
      {no ? (
        <>
          <Button kind="primary" onClick={() => { resetFlow(); go('a5-wen-unterstuetzt-du'); }}>Andere Person hinzufügen</Button>
          <Button kind="secondary" onClick={() => to('a7-einverstaendnis-einholen')}>Nochmal fragen</Button>
        </>
      ) : draft ? (
        <Button kind="primary" onClick={() => to('a7-einverstaendnis-einholen')}>Zur Nachricht</Button>
      ) : (
        <>
          {p.kontakt ? (
            <Button kind="primary" onClick={() => { update({ category: 'aktivitaet' }); to('05-swipen'); }}>{`Passendes für ${first} ansehen`}</Button>
          ) : (
            <Button kind="primary" onClick={() => to('04a-was-kann-rolf')}>{`Weiter: Was passt zu ${first}?`}</Button>
          )}
          {!call && (
            <button type="button" className={s.demo} onClick={() => go('a8-rolf-stimmt-zu')}>
              <span className={s.tag}>Demo</span>
              {`Vorschau: Was ${first} sieht`}
            </button>
          )}
        </>
      )}
    </Screen>
  );
}
