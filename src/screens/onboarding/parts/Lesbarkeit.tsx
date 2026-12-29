// Textgröße, Vorlesen und Kontraste: in B1, in „Mein Konto“ und in der Lesehilfe
import { useState } from 'react';
import { Slider, Switch } from '../../../components/form/Fields';
import { toast } from '../../../components/Toast';
import { lesbarkeit as d } from '../../../data/angebote/registrierung';
import { getReadability, setReadability, speak, type Schrift } from '../../../lib/readability';
import s from '../../angebote/B1GutLesbar.module.css';

const sizes: { id: Schrift; label: string }[] = [
  { id: 'klein', label: 'Klein' },
  { id: 'normal', label: 'Normal' },
  { id: 'gross', label: 'Groß' },
  { id: 'sehrgross', label: 'Sehr groß' },
];

/** `flach`: ohne eigene Karten, für die aufklappbare Zeile in „Mein Konto“. */
export function Lesbarkeit({ flach = false }: { flach?: boolean }) {
  const [set, setSet] = useState(getReadability);
  const size = Math.max(0, sizes.findIndex((x) => x.id === set.schrift));
  const toggles = [
    {
      ...d.toggles[0],
      on: set.vorlesen,
      change: (vorlesen: boolean) => {
        setSet(setReadability({ vorlesen }));
        if (!speak(vorlesen ? 'Ich lese dir jetzt die Texte vor.' : '') && vorlesen) toast('Dieser Browser kann nicht vorlesen.');
      },
    },
    { ...d.toggles[1], on: set.kontrast, change: (kontrast: boolean) => setSet(setReadability({ kontrast })) },
  ];
  const card = flach ? s.flach : s.card;
  return (
    <>
      <div className={card}>
        <div className={s.sizeRow}>
          <p className={s.smallA} aria-hidden>A</p>
          <Slider label="Textgröße" min={0} max={3} value={size} onChange={(v) => setSet(setReadability({ schrift: sizes[v].id }))} valueText={sizes[size].label} />
          <p className={s.largeA} aria-hidden>A</p>
        </div>
        <p className={s.sizeLabel}>Textgröße: {sizes[size].label}</p>
        <p className={s.preview}>So sieht ein Vorschlag später aus.</p>
      </div>
      <div className={`${card} ${s.toggles}`}>
        {toggles.map((t) => (
          <div key={t.label} className={s.toggleRow}>
            <p className={s.toggleLabel}>{t.label}</p>
            <Switch label={t.label} checked={t.on} onChange={t.change} />
          </div>
        ))}
      </div>
    </>
  );
}
