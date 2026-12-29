import s from './Deko.module.css';

/** Zwei dekorative Kreise im Hintergrund. */
export function Deko() {
  return (
    <>
      <div className={s.oben} />
      <div className={s.unten} />
    </>
  );
}
