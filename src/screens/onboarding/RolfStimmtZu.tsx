// A8 Vorschau: das Handy der eingeladenen Person
import { Logo } from '../../components/Logo';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { toast } from '../../components/Toast';
import { userPhoto } from '../../lib/live';
import { addressOf, firstName, genitive, updatePerson, useStore, userName } from '../../lib/store';
import { useNav } from '../../nav';
import { flowPerson, setConsent } from './flow';
import { Photo } from './parts/Photo';
import { Screen, Spacer } from './parts/Screen';
import { Title } from './parts/Text';
import s from './RolfStimmtZu.module.css';

export const routes = { 'a8-rolf-stimmt-zu': RolfStimmtZu };

export default function RolfStimmtZu() {
  const { go } = useNav();
  const state = useStore();
  const p = flowPerson(state);
  const first = firstName(p.name);
  const user = userName(state);
  const via = p.channel === 'Anruf' ? 'Per Anruf' : `Per ${p.channel}`;
  const points = [
    { icon: 'check-b35f00-20', title: 'Du entscheidest', text: 'Jeder Vorschlag ist freiwillig.' },
    { icon: 'msg-b35f00-20', title: 'Ganz einfach', text: p.kontakt ? `${via}. Dein Profil bleibt, wie es ist.` : `${via}. Ohne App, ohne Konto, ohne Passwort.` },
    { icon: 'shield-b35f00-20-2', title: 'Deine Daten', text: `${user} sieht deinen Namen, deine Nummer, dein Alter und deinen Wohnort. Ein Anbieter erfährt nur deinen Vornamen, und erst nach deinem Ja.` },
  ];
  const answer = (yes: boolean) => {
    updatePerson(p.id, { status: yes ? 'dabei' : 'abgelehnt' });
    if (!yes) setConsent(p.id, false);
    toast(yes ? `Antwort von ${first}: Ja, ich bin dabei.` : `Antwort von ${first}: Lieber nicht.`);
    go('a7b-einladung-gesendet');
  };
  return (
    <Screen variant="flow" gap={14} background="weiss">
      <p className={s.pill}>{`${genitive(first)} Handy · Vorschau`}</p>
      <button type="button" className={s.back} onClick={() => go('a7b-einladung-gesendet')}>Zurück zu deiner Ansicht</button>
      <Logo layout="hoch" className={s.logo} />
      <div className={s.inviter}>
        <Photo src={userPhoto()} className={s.photo} />
        <p className={s.inviterText}>{`${user} möchte dir ab und zu etwas vorschlagen`}</p>
      </div>
      <Title size={30}>{`Hallo ${addressOf(p)}! Bist du dabei?`}</Title>
      <div className={s.points}>
        {points.map((x) => (
          <div key={x.title} className={s.point}>
            <div className={s.pointIconBox}>
              <span className={s.pointIcon}><Icon name={x.icon} /></span>
            </div>
            <div className={s.pointText}>
              <p className={s.pointTitle}>{x.title}</p>
              <p className={s.pointBody}>{x.text}</p>
            </div>
          </div>
        ))}
      </div>
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={() => answer(true)}>Ja, ich bin dabei</Button>
      <Button kind="secondary" className={s.btn} onClick={() => answer(false)}>Lieber nicht</Button>
    </Screen>
  );
}
