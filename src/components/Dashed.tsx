type Props = { color: string; width: number; radius: number };

/** Gestrichelter Rahmen mit dem Figma-Muster 6/4 (CSS `dashed` zeichnet andere Striche). Der Elternteil braucht `position: relative`. */
export function Dashed({ color, width, radius }: Props) {
  return (
    <svg aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      <rect
        x={width / 2} y={width / 2} rx={radius - width / 2} fill="none" stroke={color} strokeWidth={width} strokeDasharray="6 4"
        style={{ width: `calc(100% - ${width}px)`, height: `calc(100% - ${width}px)` }}
      />
    </svg>
  );
}
