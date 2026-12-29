import { useEffect, useState } from 'react';
import { code } from '../../lib/validate';
import { toast } from '../Toast';
import { Button } from '../Button';
import { CodeInput } from './Fields';
import s from './CodeStep.module.css';

/** Code-Eingabe mit Countdown für "Code erneut senden". Der Prototyp verschickt nichts, also gilt jeder vollständige Code. */
export function CodeStep({ destination, next, onDone }: { destination: string; next: string; onDone: () => void }) {
  const [value, setValue] = useState('');
  const [tried, setTried] = useState(false);
  const [left, setLeft] = useState(42);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const error = tried ? code(4)(value) : null;
  const confirm = () => {
    setTried(true);
    if (code(4)(value)) return document.getElementById('code')?.focus();
    onDone();
  };
  useEffect(() => {
    if (value.length === 4) setTried(false);
  }, [value]);
  return (
    <>
      <CodeInput id="code" value={value} onChange={setValue} error={error} label={`Bestätigungscode für ${destination}`} />
      <div className={s.row}>
        {left > 0 ? (
          <p className={s.wait} aria-live="off">Code erneut senden in 0:{String(left).padStart(2, '0')}</p>
        ) : (
          <button type="button" className={s.resend} onClick={() => { setLeft(42); setValue(''); toast('Probeversion: Es kommt kein Code. Tippe vier beliebige Zahlen ein.'); }}>Code erneut senden</button>
        )}
      </div>
      <p className={s.demo}>Probeversion: Tippe vier beliebige Zahlen ein.</p>
      <div className={s.spacer} />
      <Button kind="primary" className={s.btn} to={next} onClick={confirm}>Bestätigen</Button>
    </>
  );
}
