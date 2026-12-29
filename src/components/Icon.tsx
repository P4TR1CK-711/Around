const files = import.meta.glob<string>('../assets/icons/*.svg', { eager: true, import: 'default' });
const icons = Object.fromEntries(Object.entries(files).map(([p, url]) => [p.split('/').pop()!.replace('.svg', ''), url]));

type Props = { name: string; w?: number; h?: number };

/** Icon aus Figma. Mit `w`/`h` ragt die Grafik (z. B. wegen der Linienstärke) mittig über ihre Box hinaus, auch um halbe Pixel. */
export function Icon({ name, w, h }: Props) {
  if (!w || !h) return <img src={icons[name]} alt="" style={{ width: '100%', height: '100%' }} />;
  return (
    <svg aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <image href={icons[name]} x="50%" y="50%" width={w} height={h} transform={`translate(${-w / 2} ${-h / 2})`} />
    </svg>
  );
}
