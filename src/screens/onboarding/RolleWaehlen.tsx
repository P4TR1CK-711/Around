// 02 Rolle wählen
import { useState } from 'react';
import { Button } from '../../components/Button';
import { rolle } from '../../data/onboarding/rolle';
import { getState, update, type Person, type Role, type State } from '../../lib/store';
import { useNav } from '../../nav';
import { RoleCard } from './parts/RoleCard';
import { Screen, Spacer } from './parts/Screen';
import { StepHeader } from './parts/StepHeader';
import { Title } from './parts/Text';
import s from './RolleWaehlen.module.css';

export const routes = { '02-rolle-waehlen': RolleWaehlen };

/** Vorausgewählt wird nur eine Rolle, die schon einmal durchlaufen wurde. */
const previous = (s: State): Role | null => {
  const done: Record<Role, boolean> = {
    selbst: s.people.some((p) => p.me),
    // Beispielpersonen zählen erst, wenn man angemeldet ist.
    angehoerige: s.people.some((p) => !p.me && (!p.demo || s.loggedIn)),
    anbieter: !!s.provider,
    // Nur die Beispielperson Rolf, keine wählbare Rolle
    empfaenger: false,
  };
  return done[s.role] ? s.role : (Object.keys(done) as Role[]).find((r) => done[r]) ?? null;
};

export default function RolleWaehlen() {
  const { go } = useNav();
  const [picked, setPicked] = useState<Role | null>(() => previous(getState()));
  const [error, setError] = useState(false);

  const next = () => {
    if (!picked) {
      setError(true);
      document.getElementById('rollen')?.focus();
      return;
    }
    update({ role: picked, loggedOut: false });
    // Ist die Rolle schon eingerichtet, geht es direkt weiter.
    const { people, activeId, category, loggedIn } = getState();
    const passt = (p: Person) =>
      picked === 'selbst' ? !!p.me : picked === 'angehoerige' && !p.me && (!p.demo || loggedIn) && p.status !== 'entwurf' && p.status !== 'abgelehnt';
    const person = people.find((p) => p.id === activeId && passt(p)) ?? people.find(passt);
    if (person) {
      update({ activeId: person.id, category: person.kinds.includes(category) ? category : person.kinds[0] ?? 'aktivitaet' });
      return go(person.interests.length ? '05-swipen' : '04a-was-kann-rolf');
    }
    go(picked === 'anbieter' && getState().provider ? '13-verein-uebersicht' : rolle.roles.find((r) => r.id === picked)!.to);
  };

  return (
    <Screen variant="card" gap={16}>
      <StepHeader to="back" label="" />
      <Title>{rolle.title}</Title>
      <div id="rollen" role="radiogroup" aria-label={rolle.title} tabIndex={-1} className={s.list}>
        {rolle.roles.map((role) => <RoleCard key={role.id} {...role} selected={role.id === picked} onSelect={() => { setPicked(role.id as Role); setError(false); }} />)}
      </div>
      {error && !picked && <p className={s.error} role="alert">Bitte wähle aus, wie du AROUND nutzen möchtest.</p>}
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={next}>{rolle.next}</Button>
    </Screen>
  );
}
