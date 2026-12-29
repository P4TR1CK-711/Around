// A1 Start
import { Logo } from '../../components/Logo';
import { Button } from '../../components/Button';
import { start } from '../../data/onboarding/konto';
import { getState, update } from '../../lib/store';
import { useNav } from '../../nav';
import { Photo } from './parts/Photo';
import { Screen, Spacer } from './parts/Screen';
import { Lead, Title } from './parts/Text';
import s from './Start.module.css';

export const routes = { 'a1-start': Start };

export default function Start() {
  const { go } = useNav();
  const create = () => {
    // Aus einer Beispielansicht: a2 legt ein neues, leeres Konto an
    if (getState().persona) update({ loggedIn: false });
    go(start.create.to);
  };
  return (
    <Screen variant="flow" gap={16} padTop={56}>
      <div className={s.kopf}>
        <Logo layout="hoch" className={s.logo} />
        <button type="button" className={s.schrift} onClick={() => go('lesehilfe')}>Schrift größer stellen</button>
      </div>
      <Photo src={start.photo} className={s.photo} />
      <Title size={30}>{start.title}</Title>
      <Lead>{start.text}</Lead>
      <p className={s.kosten}>{start.kosten}</p>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={create}>{start.create.label}</Button>
      <Button kind="secondary" className={s.btn} to={start.login.to}>{start.login.label}</Button>
      <button type="button" className={s.personas} onClick={() => go('p1-personas')}>Erst mal umsehen: Beispielpersonen</button>
    </Screen>
  );
}
