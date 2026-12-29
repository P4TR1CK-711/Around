// A1 Start
import { Logo } from '../../components/Logo';
import { Button } from '../../components/Button';
import { start } from '../../data/onboarding/konto';
import { firstName, getState, update, useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { Icon } from '../../components/Icon';
import { setZiel, type Ziel } from './flow';
import { Photo } from './parts/Photo';
import { Screen, Spacer } from './parts/Screen';
import { Lead, Title } from './parts/Text';
import s from './Start.module.css';

export const routes = { 'a1-start': Start };

export default function Start() {
  const { go } = useNav();
  const { loggedIn, persona, user, provider, role } = useStore();
  const create = (ziel: Ziel = '') => {
    setZiel(ziel);
    // Aus einer Beispielansicht: a2 legt ein neues, leeres Konto an
    if (getState().persona) update({ loggedIn: false });
    go(start.create.to);
  };
  return (
    <Screen variant="flow" gap={12} padTop={56}>
      <div className={s.kopf}>
        <Logo layout="hoch" className={s.logo} />
        <button type="button" className={s.schrift} onClick={() => go('lesehilfe')}>Schrift größer stellen</button>
      </div>
      <Photo src={start.photo} className={s.photo} />
      <Title size={30}>{start.title}</Title>
      <Lead>{start.text}</Lead>
      {loggedIn && !persona && user.vorname && (
        <Button kind="lila" className={s.btn} onClick={() => go(role === 'anbieter' && provider ? '13-verein-uebersicht' : '05-swipen')}>Weiter als {firstName(user.vorname)}</Button>
      )}
      <div className={s.ziele} role="group" aria-label={start.zieleTitel}>
        {start.ziele.map((z) => (
          <button key={z.id} type="button" className={s.ziel} onClick={() => create(z.id as Ziel)}>
            <span className={s.zielIcon}><Icon name={z.icon} /></span>
            {z.label}
          </button>
        ))}
      </div>
      <p className={s.kosten}>{start.kosten}</p>
      <Spacer />
      <div className={s.knoepfe}>
        <Button kind="primary" className={s.btn} onClick={() => create()}>{start.create.label}</Button>
        <Button kind="secondary" className={s.btn} to={start.login.to}>{start.login.label}</Button>
      </div>
      <button type="button" className={s.personas} onClick={() => create('anbieter')}>{start.anbieten}</button>
      <button type="button" className={s.personas} onClick={() => go('p1-personas')}>Erst mal umsehen: Beispielpersonen</button>
    </Screen>
  );
}
