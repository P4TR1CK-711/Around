import { confetti } from '../../../data/vorschlag/confetti';
import s from './Confetti.module.css';

/** Konfetti; `shift` verschiebt alle Stücke senkrecht (px). */
export function Confetti({ shift = 0 }: { shift?: number }) {
  return (
    <>
      {confetti.map((c, i) => (
        <div
          key={i}
          className={s.piece}
          style={{
            left: c.x,
            top: c.y + shift,
            width: c.w,
            height: c.h,
            background: c.color,
            transform: c.rot === undefined ? undefined : `rotate(${c.rot}deg)`,
          }}
        />
      ))}
    </>
  );
}
