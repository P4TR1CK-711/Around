import s from './Deko.module.css';

type Props = {
  /** bunt: Lila und Apricot, orange: beide Kreise in Orange-Hell */
  tone: 'bunt' | 'orange';
  /** a: Screens 07 bis 12, b: Screens 17 bis d5 */
  size?: 'a' | 'b';
};

/** Die zwei Eckkreise hinter dem Inhalt. */
export function Deko({ tone, size = 'a' }: Props) {
  return (
    <>
      <div className={`${s.top} ${s[size]} ${s[tone]}`} />
      <div className={`${s.bottom} ${s[size]} ${s[tone]}`} />
    </>
  );
}
