// 02 Rolle wählen
import { useState } from 'react';
import { Button } from '../../components/Button';
import { rolle } from '../../data/onboarding/rolle';
import { getState, update, type Person, type Role, type State } from '../../lib/store';
import { useNav } from '../../nav';
import { RoleCard } from './parts/RoleCard';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Lead, Title } from './parts/Text';
import { resetFlow, setFlow } from './flow';
import s from './RolleWaehlen.module.css';

export const routes = { '02-rolle-waehlen': RolleWaehlen };

/** Auf dem Bildschirm sind Kind und andere getrennt, gespeichert wird für beide die Rolle „angehoerige“. */
type Wahl = Role | 'kind';

/** Vorausgewählt wird nur eine Rolle, die schon einmal durchlaufen wurde. */
const previous = (s: State): Wahl | null => {
  const done: Record<Wahl, boolean> = {
    selbst: s.people.some((p) => p.me),
    // Beispielpersonen zählen erst, wenn man angemeldet ist.
    angehoerige: s.people.some((p) => !p.me && !p.kids && (!p.demo || s.loggedIn)),
    kind: s.people.some((p) => p.kids && (!p.demo || s.loggedIn)),
    anbieter: !!s.provider,
    // Nur die Beispielperson Rolf, keine wählbare Rolle
    empfaenger: false,
  };
  if (s.role === 'angehoerige' && done.kind && s.people.find((p) => p.id === s.activeId)?.kids) return 'kind';
  return done[s.role] ? s.role : (Object.keys(done) as Wahl[]).find((r) => done[r]) ?? null;
};

export default function RolleWaehlen() {
  const { go } = useNav();
  const [picked, setPicked] = useState<Wahl | null>(() => previous(getState()));
  const [error, setError] = useState(false);

  const next = () => {
    if (!picked) {
      setError(true);
      document.getElementById('rollen')?.focus();
      return;
    }
    update({ role: picked === 'kind' ? 'angehoerige' : picked, loggedOut: false });
    // Ist die Rolle schon eingerichtet, geht es direkt weiter.
    const { people, activeId, category, loggedIn } = getState();
    const passt = (p: Person) =>
      picked === 'selbst' ? !!p.me : picked === 'kind' ? !!p.kids && (!p.demo || loggedIn) : picked === 'angehoerige' && !p.me && !p.kids && (!p.demo || loggedIn) && p.status !== 'entwurf' && p.status !== 'abgelehnt';
    const person = people.find((p) => p.id === activeId && passt(p)) ?? people.find(passt);
    if (person) {
      update({ activeId: person.id, category: person.kinds.includes(category) ? category : person.kinds[0] ?? 'aktivitaet' });
      return go(person.interests.length ? '05-swipen' : person.kids ? '04-was-passt-zu-rolf' : '04a-was-kann-rolf');
    }
    if (picked === 'kind') {
      resetFlow();
      setFlow({ mode: 'kind' });
    }
    go(picked === 'anbieter' && getState().provider ? '13-verein-uebersicht' : rolle.roles.find((r) => r.id === picked)!.to);
  };

  return (
    <Screen variant="card" gap={16}>
      <StepHeader to="back" label="" />
      <Title>{rolle.title}</Title>
      <Lead size={16}>{rolle.lead}</Lead>
      <div id="rollen" role="radiogroup" aria-label={rolle.title} tabIndex={-1} className={s.list}>
        {rolle.roles.map((role) => <RoleCard key={role.id} {...role} selected={role.id === picked} onSelect={() => { setPicked(role.id as Wahl); setError(false); }} />)}
      </div>
      {error && !picked && <p className={s.error} role="alert">Bitte wähle aus, wie du AROUND nutzen möchtest.</p>}
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{rolle.next}</Button>
    </Screen>
  );
}
