import { ChipSelect } from '../../../components/form/Fields';
import type { Kontakt } from '../../../lib/kontakte';
import { firstName } from '../../../lib/store';
import s from './SchonDabei.module.css';

const beziehungen = ['Papa', 'Mama', 'Oma', 'Opa', 'Tante', 'Onkel', 'Nachbar:in', 'Freund:in', 'Andere'];

type Props = {
  kontakte: Kontakt[];
  /** Name des gewählten Kontakts, '' = keiner */
  value: string;
  onSelect: (name: string) => void;
  relation: string;
  onRelation: (r: string) => void;
};

/** Kontakte, die schon bei AROUND sind: antippen statt neu anlegen. */
export function SchonDabei({ kontakte, value, onSelect, relation, onRelation }: Props) {
  const k = kontakte.find((x) => x.name === value);
  return (
    <section className={s.box} aria-label="Schon bei AROUND">
      <p className={s.titel}>Schon bei AROUND</p>
      <p className={s.text}>Antippen, dann musst du nichts neu anlegen.</p>
      <div className={s.reihe} role="radiogroup" aria-label="Kontakte bei AROUND">
        {kontakte.map((x) => (
          <button key={x.name} type="button" role="radio" aria-checked={x.name === value} aria-label={`${x.name}, ${x.age}`} className={`${s.person} ${x.name === value ? s.an : ''}`} onClick={() => onSelect(x.name === value ? '' : x.name)}>
            <span className={s.foto} style={{ backgroundImage: `url("${x.photo}")` }} />
            <span className={s.name}>{firstName(x.name)}</span>
          </button>
        ))}
      </div>
      {k && (
        <div className={s.info}>
          <p className={s.wer}>{`${k.name}, ${k.age} · ${k.ort}`}</p>
          <p className={s.text}>{k.kids ? 'Vom anderen Elternteil angelegt. Ihr sucht dann beide für Mia aus.' : `Mag ${k.interests.join(', ')}${k.channel === 'Anruf' ? '. Kein Smartphone, du rufst an.' : ''}`}</p>
          {!k.kids && (
            <>
              <p className={s.frage}>{`Wer ist ${firstName(k.name)} für dich?`}</p>
              <ChipSelect size="sm" label="Beziehung" options={beziehungen.map((label) => ({ label }))} value={[relation]} onChange={(x) => onRelation(x[0])} />
            </>
          )}
        </div>
      )}
      <p className={s.klein}>Beispiel-Kontakte. Dein Adressbuch wird nicht gelesen.</p>
    </section>
  );
}
