// Foto zuschneiden: Ausschnitt verschieben, vergrößern, drehen. Sitzt neben dem Toaster in App.tsx.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from './Button';
import { Slider } from './form/Fields';
import s from './PhotoCrop.module.css';

/** rund: Profilfoto (quadratisch, höchstens 600 px), quer: Angebotsfoto (3:2, höchstens 900 px) */
export type Shape = 'rund' | 'quer';
type Job = { img: HTMLImageElement; shape: Shape; done: (dataUrl: string) => void };
/** `x`/`y`: Mitte des Ausschnitts in Bildpixeln, unabhängig von der Anzeigegröße. */
type View = { src: HTMLCanvasElement; x: number; y: number; zoom: number };

let open: (job: Job) => void = () => {};
export const openCrop = (job: Job) => open(job);

const MAX_ZOOM = 4;

/** Kopie (höchstens 2400 px, spart Speicher), auf Wunsch um 90° gedreht. */
function copy(source: HTMLImageElement | HTMLCanvasElement, turn: boolean) {
  const k = Math.min(1, 2400 / Math.max(source.width, source.height));
  const w = Math.round(source.width * k), h = Math.round(source.height * k);
  const c = document.createElement('canvas');
  c.width = turn ? h : w;
  c.height = turn ? w : h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; // durchsichtige Bilder würden als JPEG sonst schwarz
  g.fillRect(0, 0, c.width, c.height);
  if (turn) {
    g.translate(h, 0);
    g.rotate(Math.PI / 2);
  }
  g.drawImage(source, 0, 0, w, h);
  return c;
}

/** Größe des Ausschnitts in Bildpixeln */
const cut = (v: View, aspect: number) => {
  const w = Math.min(v.src.width, v.src.height * aspect) / v.zoom;
  return { w, h: w / aspect };
};
/** Der Ausschnitt bleibt immer ganz im Bild. */
const clamp = (v: View, aspect: number): View => {
  const { w, h } = cut(v, aspect);
  return { ...v, x: Math.min(v.src.width - w / 2, Math.max(w / 2, v.x)), y: Math.min(v.src.height - h / 2, Math.max(h / 2, v.y)) };
};
const paint = (target: HTMLCanvasElement, v: View, aspect: number) => {
  const { w, h } = cut(v, aspect);
  target.getContext('2d')!.drawImage(v.src, v.x - w / 2, v.y - h / 2, w, h, 0, 0, target.width, target.height);
};

export function PhotoDialog() {
  const [job, setJob] = useState<Job | null>(null);
  useEffect(() => {
    open = setJob;
    return () => { open = () => {}; };
  }, []);
  return job && <Crop job={job} close={() => setJob(null)} />;
}

function Crop({ job, close }: { job: Job; close: () => void }) {
  const aspect = job.shape === 'rund' ? 1 : 1.5;
  const size = job.shape === 'rund' ? 600 : 900;
  const [view, setView] = useState<View>(() => {
    const src = copy(job.img, false);
    return { src, x: src.width / 2, y: src.height / 2, zoom: 1 };
  });
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  /** close() gibt den Fokus an den Knopf zurück, der den Dialog geöffnet hat. */
  const leave = () => {
    dialog.current?.close();
    close();
  };

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
    canvas.current!.focus();
    addEventListener('hashchange', leave);
    return () => removeEventListener('hashchange', leave);
  }, []);
  useEffect(() => paint(canvas.current!, view, aspect), [view, aspect]);

  /** Bild um so viele Bildschirmpixel verschieben. Gemessen wird die echte Anzeigegröße, auch bei verkleinertem Handyrahmen. */
  const move = (dx: number, dy: number) => {
    const shown = canvas.current!.getBoundingClientRect().width;
    setView((v) => {
      const k = cut(v, aspect).w / shown;
      return clamp({ ...v, x: v.x - dx * k, y: v.y - dy * k }, aspect);
    });
  };
  const zoom = (z: number) => setView((v) => clamp({ ...v, zoom: Math.min(MAX_ZOOM, Math.max(1, z)) }, aspect));
  const turn = () => setView((v) => clamp({ ...v, src: copy(v.src, true), x: v.src.height - v.y, y: v.x }, aspect));

  const down = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = { x: e.clientX, y: e.clientY };
  };
  const drag = (e: PointerEvent) => {
    if (!last.current) return;
    move(e.clientX - last.current.x, e.clientY - last.current.y);
    last.current = { x: e.clientX, y: e.clientY };
  };
  const key = (e: KeyboardEvent) => {
    const step: Record<string, [number, number]> = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] };
    if (step[e.key]) move(...step[e.key]);
    else if (e.key === '+') zoom(view.zoom + 0.2);
    else if (e.key === '-') zoom(view.zoom - 0.2);
    else return;
    e.preventDefault();
  };
  const apply = () => {
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(Math.min(size, cut(view, aspect).w)));
    out.height = Math.max(1, Math.round(out.width / aspect));
    paint(out, view, aspect);
    leave();
    job.done(out.toDataURL('image/jpeg', 0.85));
  };

  return (
    <dialog ref={dialog} className={s.sheet} aria-labelledby="crop-titel" onCancel={(e) => { e.preventDefault(); leave(); }}>
      <h2 id="crop-titel" className={s.title}>Foto zuschneiden</h2>
      <p className={s.hint}>{job.shape === 'rund' ? 'Ziehe das Bild, bis das Gesicht im Kreis ist.' : 'Ziehe das Bild, bis alles Wichtige zu sehen ist.'}</p>
      <div className={`${s.frame} ${job.shape === 'rund' ? s.round : s.wide}`}>
        <canvas
          ref={canvas}
          width={size}
          height={size / aspect}
          className={s.canvas}
          tabIndex={0}
          role="application"
          aria-label="Bildausschnitt. Mit den Pfeiltasten verschieben, mit Plus und Minus vergrößern."
          onPointerDown={down}
          onPointerMove={drag}
          onPointerUp={() => (last.current = null)}
          onPointerCancel={() => (last.current = null)}
          onKeyDown={key}
        />
      </div>
      <div className={s.zoom}>
        <button type="button" className={s.small} onClick={() => zoom(view.zoom - 0.25)}>Kleiner</button>
        <Slider label="Bild vergrößern" min={100} max={MAX_ZOOM * 100} value={Math.round(view.zoom * 100)} onChange={(v) => zoom(v / 100)} valueText={`${Math.round(view.zoom * 100)} Prozent`} />
        <button type="button" className={s.small} onClick={() => zoom(view.zoom + 0.25)}>Größer</button>
      </div>
      <button type="button" className={s.small} onClick={turn}>90° drehen</button>
      <Button kind="primary" className={s.btn} onClick={apply}>Übernehmen</Button>
      <Button kind="secondary" className={s.btn} onClick={leave}>Abbrechen</Button>
    </dialog>
  );
}
