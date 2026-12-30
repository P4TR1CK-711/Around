// C5 Geschafft: Was jetzt mit dem neuen Angebot passiert
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { toast } from '../../components/Toast';
import { PLUS } from '../../data/angebote/preise';
import { useStore } from '../../lib/store';
import { useNav } from '../../nav';
import { formRoute, limitReached, LIMIT_TEXT, NEW_KEY, PICK_KEY } from './parts/offer';
import { ScreenFrame, Spacer } from './parts/ScreenFrame';
import { Heading, Lead } from './parts/Text';
import s from './C5Geschafft.module.css';

export const routes = { 'c5-geschafft': C5Geschafft };

export default function C5Geschafft() {
  const { go } = useNav();
  const item = useStore().published.find((p) => p.id === sessionStorage.getItem(NEW_KEY));
  if (!item) {
    return (
      <ScreenFrame gap={12}>
        <Heading size={24}>Deine Angebote</Heading>
        <Lead size={15}>Du findest sie in der Übersicht.</Lead>
        <Spacer />
        <Button kind="primary" className={s.btn} to="13-verein-uebersicht">Zur Übersicht</Button>
      </ScreenFrame>
    );
  }
  const full = limitReached(item.kind);
  const steps = item.online
    ? ['Passende Menschen in der Nähe sehen es beim Wischen.', 'Zusagen findest du in der Übersicht.', 'Du kannst es jederzeit ändern oder pausieren.']
    : ['Wir prüfen deine Angaben, meist in unter 24 Stunden.', 'Danach sehen es passende Menschen in der Nähe.', 'Den Stand findest du in der Übersicht.'];
  const share = async () => {
    const data = { title: 'AROUND', text: `„${item.title}“ bei AROUND`, url: location.href.split('#')[0] };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(`${data.text}: ${data.url}`);
      toast('Kopiert. Du kannst den Link jetzt einfügen.');
    } catch (e) {
      // Wer das Teilen-Fenster schließt, braucht keine Meldung.
      if ((e as Error).name !== 'AbortError') toast('Teilen ging hier leider nicht.');
    }
  };
  return (
    <ScreenFrame gap={14}>
      <div className={s.mark}><span className={s.markIcon}><Icon name="check-b35f00-48" /></span></div>
      <Heading size={28}>Geschafft!</Heading>
      <p className={s.status} role="status">{item.online ? `„${item.title}“ ist online.` : `„${item.title}“ wird geprüft.`}</p>
      <ol className={s.list}>
        {steps.map((t) => <li key={t}>{t}</li>)}
      </ol>
      <Spacer />
      {full && <p className={s.note}>{LIMIT_TEXT}</p>}
      <Button kind="primary" className={s.btn} to="13-verein-uebersicht">Zur Übersicht</Button>
      {full
        ? <Button kind="secondary" className={s.btn} onClick={() => { sessionStorage.setItem(PICK_KEY, PLUS); go('e1-preise-fuer-anbieter'); }}>{`${PLUS} ansehen`}</Button>
        : <Button kind="secondary" className={s.btn} onClick={() => go(formRoute[item.kind])}>Noch ein Angebot</Button>}
      <Button kind="secondary" className={s.btn} onClick={share}>Link teilen</Button>
      <p className={s.note}>Im Prototyp führt der Link zur Startseite von AROUND.</p>
    </ScreenFrame>
  );
}
