// Annehmen oder Ablehnen direkt auf der Karte (r1 und 16)
import { useState, type ReactNode } from 'react';
import { ChipSelect } from '../../../components/form/Fields';
import { updateProposal, type Proposal } from '../../../lib/store';
import { reasonOptions } from './view';
import s from './Antworten.module.css';

/** Stand vor einer Antwort, für „Rückgängig“ */
export type Vorher = Pick<Proposal, 'status' | 'cancelled' | 'callback' | 'reasons'>;
export const vorher = ({ status, cancelled, callback, reasons }: Proposal): Vorher => ({ status, cancelled, callback, reasons });

type Props = {
  p: Proposal;
  onAnswer: (before: Vorher, yes: boolean) => void;
  /** Dritter Weg (Details, anderer Tag) */
  children?: ReactNode;
};

export function Antworten({ p, onAnswer, children }: Props) {
  const [declining, setDeclining] = useState(false);
  const [reasons, setReasons] = useState<string[]>([]);
  const answer = (yes: boolean) => {
    const before = vorher(p);
    updateProposal(p.id, { status: yes ? 'zugesagt' : 'abgesagt', cancelled: yes ? undefined : false, callback: undefined, reasons: !yes && reasons.length ? reasons : undefined });
    onAnswer(before, yes);
  };
  if (declining) {
    return (
      <div className={s.box}>
        <p className={s.question}>Magst du sagen, warum? (freiwillig)</p>
        <ChipSelect multi label="Grund" options={reasonOptions} value={reasons} onChange={setReasons} />
        <button type="button" className={s.yes} onClick={() => answer(false)}>Absenden</button>
        <button type="button" className={s.quiet} onClick={() => setDeclining(false)}>Abbrechen</button>
      </div>
    );
  }
  return (
    <div className={s.box}>
      <button type="button" className={s.yes} onClick={() => answer(true)}>Annehmen</button>
      <button type="button" className={s.no} onClick={() => setDeclining(true)}>Ablehnen</button>
      {children}
    </div>
  );
}
