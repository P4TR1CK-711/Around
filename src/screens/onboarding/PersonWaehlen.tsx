// 03 Für wen suchst du?
import { Button } from '../../components/Button';
import { photoOf } from '../../lib/live';
import { activePerson, demoVisible, displayName, firstName, setDemo, update, useStore, type Person } from '../../lib/store';
import { useNav } from '../../nav';
import { AddPerson, PersonCard } from './parts/PersonCard';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Lead, Title } from './parts/Text';
import s from './PersonWaehlen.module.css';

export const routes = { '03-person-waehlen': PersonWaehlen };

const contact = (p: Person) => {
  if (p.status === 'eingeladen') return 'Antwort steht aus';
  if (p.status === 'entwurf') return 'Noch nicht gefragt';
  if (p.status === 'abgelehnt') return 'Möchte gerade nicht';
  if (p.kids) return `${p.ort || 'Ort offen'} · Du entscheidest`;
  if (p.me) return `Das bist du${p.ort ? ` · ${p.ort}` : ''}`;
  return `${p.ort || 'Ort offen'} · Vorschlag per ${p.channel}`;
};

export default function PersonWaehlen() {
  const { go } = useNav();
  const state = useStore();
  // Eigene zuerst, Beispiele danach
  const list = [...state.people.filter((p) => !p.demo), ...state.people.filter((p) => p.demo)];
  const active = activePerson(state);
  const chosen = list.find((p) => p.id === active?.id) ?? list[0];
  const demo = demoVisible(state);
  const declined = chosen?.status === 'abgelehnt';
  const who = chosen?.me ? 'mir' : firstName(chosen?.name ?? '');

  const next = () => {
    update({ activeId: chosen.id });
    if (declined) return go('a7-einverstaendnis-einholen');
    if (!chosen.interests.length) return go(chosen.kids ? '04-was-passt-zu-rolf' : '04a-was-kann-rolf');
    if (!chosen.kinds.includes(state.category)) update({ category: chosen.kinds[0] ?? 'aktivitaet' });
    go('05-swipen');
  };

  return (
    <Screen variant="card" gap={16}>
      <StepHeader to="back" label="" />
      <Title>Für wen suchst du?</Title>
      <Lead size={16}>Für dein Kind entscheidest du. Alle anderen bekommen deinen Vorschlag per Nachricht oder Anruf.</Lead>
      {!chosen && <p className={s.empty}>Noch niemand angelegt</p>}
      <div role="radiogroup" aria-label="Für wen suchst du?" className={s.list}>
        {list.map((p) => (
          <PersonCard
            key={p.id}
            photo={photoOf(p)}
            name={`${p.me ? `${firstName(p.name)} (ich)` : displayName(p)}${p.age ? `, ${p.age}` : ''}`}
            contactIcon={p.kids ? 'smile-b35f00-18' : p.channel === 'Anruf' ? 'phone-6e6475-16' : 'msg-6e6475-16'}
            contact={contact(p)}
            interests={p.interests.slice(0, 3)}
            tag={p.demo ? 'Beispiel' : undefined}
            selected={p.id === chosen?.id}
            onSelect={() => update({ activeId: p.id })}
          />
        ))}
      </div>
      {chosen && <AddPerson label="Person hinzufügen" icon="plus-b35f00-22" to="a5-wen-unterstuetzt-du" />}
      <button type="button" className={s.demo} onClick={() => setDemo(!demo)}>{demo ? 'Beispielpersonen ausblenden' : 'Beispielpersonen zeigen'}</button>
      <Spacer />
      {chosen ? (
        <Button kind="primary" className={s.btn} onClick={next}>{declined ? `${who} nochmal fragen` : `Weiter ${chosen.me ? 'für mich' : `mit ${who}`}`}</Button>
      ) : (
        <Button kind="primary" className={s.btn} to="a5-wen-unterstuetzt-du">Person hinzufügen</Button>
      )}
    </Screen>
  );
}
