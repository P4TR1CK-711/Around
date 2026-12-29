// B6 Vertrauensperson
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { PhoneInput, TextInput } from '../../components/form/Fields';
import { dependsOn, useForm } from '../../components/form/useForm';
import { toast } from '../../components/Toast';
import { vertrauensperson as d, schrittLabels, REGISTRIERUNG_SCHRITTE } from '../../data/angebote/registrierung';
import { lenaDaten } from '../../lib/beispiel';
import { avatar } from '../../lib/live';
import { dateOf, deckFor } from '../../lib/offers';
import { addProposal, firstName, getState, personById, update, useStore } from '../../lib/store';
import { name, phone } from '../../lib/validate';
import { useNav } from '../../nav';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { StepHeader } from './parts/StepHeader';
import { Heading, Lead } from './parts/Text';
import s from './B6Vertrauensperson.module.css';

export const routes = { 'b6-vertrauensperson': B6Vertrauensperson };

/** Zum Ausprobieren: Die Vertrauensperson schlägt gleich etwas Passendes vor. */
function suggest(trust: string) {
  const state = getState();
  const me = personById('ich', state);
  if (!me || state.proposals.some((p) => p.personId === me.id && p.from?.name === trust)) return false;
  const offer = me.kinds.flatMap((k) => deckFor(me, k, state))[0];
  if (!offer) return false;
  const vorname = me.name === 'Ich' ? '' : `${firstName(me.name)}, `;
  addProposal({ personId: me.id, offerId: offer.id, date: dateOf(offer), channel: me.channel, companion: false, status: 'gesendet', message: `${vorname}${vorname ? 's' : 'S'}chau mal, das könnte dir gefallen!`, from: { name: trust, photo: avatar(trust) } });
  return true;
}

export default function B6Vertrauensperson() {
  const { go } = useNav();
  const { self } = useStore();
  type V = { trustName: string; trustPhone: string; trustCc: string };
  const f = useForm<V>(
    { trustName: self.trustName || (lenaDaten().trustName ?? ''), trustPhone: self.trustPhone || (lenaDaten().trustPhone ?? ''), trustCc: self.trustCc },
    { trustName: name, trustPhone: dependsOn<V>((v) => phone(v.trustCc, true)) },
    'b6',
  );
  const invite = () => f.submit((v) => {
    update({ self: { ...self, trustName: v.trustName.trim(), trustPhone: v.trustPhone.trim(), trustCc: v.trustCc } });
    const trust = firstName(v.trustName);
    const demo = suggest(trust);
    toast(`Einladung an ${trust} ist unterwegs.${demo ? ` Demo: ${trust} hat dir schon einen Vorschlag geschickt, du findest ihn unter „Termine“.` : ''}`);
    go(d.next);
  });
  return (
    <ScreenFrame gap={14}>
      <StepHeader back="back" label={schrittLabels[5]} progress={{ current: 5, total: REGISTRIERUNG_SCHRITTE }} />
      <Heading size={28}>{d.title}</Heading>
      <Lead size={17}>{d.lead}</Lead>
      <div className={s.card}>
        <div className={s.row}>
          <div className={s.photo}><span className={s.icon}><Icon name={d.icon} /></span></div>
          <div className={s.texts}>
            <p className={s.title}>{d.cardTitle}</p>
            <p className={s.text}>{d.cardText}</p>
          </div>
        </div>
      </div>
      <TextInput {...f.field('trustName')} label="Name" icon="user-6e6475-20" autoComplete="off" placeholder="z. B. Anna Schneider" />
      <PhoneInput {...f.field('trustPhone')} label="Handynummer" cc={f.values.trustCc} onCc={(c) => f.set('trustCc', c)} />
      <Spacer />
      <Button kind="primary" className={s.btn} onClick={invite}>{d.invite}</Button>
      <Button kind="secondary" className={s.btn} to={d.next}>{d.skip}</Button>
    </ScreenFrame>
  );
}
