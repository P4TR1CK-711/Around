import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { openCrop, type Shape } from '../PhotoCrop';
import { countries } from '../../lib/validate';
import s from './Fields.module.css';

type Base = {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  error?: string | null;
  /** Kleiner Hilfetext unter dem Feld, solange kein Fehler da ist. */
  hint?: string;
};

/** Beschriftung, Feld, Hilfe- oder Fehlertext. Fehler werden vorgelesen (role="alert"). */
export function FieldShell({ id, label, error, hint, children, optional }: { id: string; label: string; error?: string | null; hint?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className={s.field}>
      <label className={s.label} htmlFor={id}>
        {label}
        {optional && <span className={s.optional}> (freiwillig)</span>}
      </label>
      {children}
      {error ? (
        <p className={s.error} id={`${id}-msg`} role="alert">
          <span aria-hidden className={s.errorIcon}>!</span>
          {error}
        </p>
      ) : (
        hint && <p className={s.hint} id={`${id}-msg`}>{hint}</p>
      )}
    </div>
  );
}

type TextProps = Base & {
  icon?: string;
  type?: 'text' | 'email' | 'password' | 'tel' | 'date' | 'time';
  inputMode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'email';
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
  /** Mehrzeilig (Textarea) mit so vielen Zeilen. */
  rows?: number;
  /** Text rechts im Feld, z. B. „€ / Std.“ */
  suffix?: string;
  optional?: boolean;
  large?: boolean;
  /** Zeichenzähler bei mehrzeiligen Feldern */
  counter?: boolean;
};

/** Text-, E-Mail-, Passwort-, Datums- und Zahleneingabe im AROUND-Stil. */
export function TextInput({ id, label, value, onChange, onBlur, error, hint, icon, type = 'text', inputMode, autoComplete, placeholder, maxLength, rows, suffix, optional, large, counter }: TextProps) {
  const [show, setShow] = useState(false);
  const common = {
    id,
    value,
    placeholder,
    maxLength,
    autoComplete,
    inputMode,
    onBlur,
    'aria-invalid': !!error,
    'aria-describedby': error || hint ? `${id}-msg` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <FieldShell id={id} label={label} error={error} hint={counter && rows ? `${value.length} / ${maxLength} Zeichen` : hint} optional={optional}>
      <div className={`${s.box} ${error ? s.invalid : ''} ${rows ? s.multi : ''} ${large ? s.large : ''}`}>
        {icon && <span className={s.icon}><Icon name={icon} /></span>}
        {rows ? (
          <textarea {...common} rows={rows} className={s.input} />
        ) : (
          <input {...common} type={type === 'password' && show ? 'text' : type} className={s.input} spellCheck={type === 'text' ? undefined : false} />
        )}
        {suffix && <span className={s.suffix}>{suffix}</span>}
        {type === 'password' && (
          <button type="button" className={s.reveal} onClick={() => setShow(!show)} aria-pressed={show}>
            {show ? 'Verbergen' : 'Anzeigen'}
          </button>
        )}
      </div>
    </FieldShell>
  );
}

/** Telefonnummer mit Auswahl der Ländervorwahl. */
export function PhoneInput({ cc, onCc, large, ...p }: Base & { cc: string; onCc: (cc: string) => void; large?: boolean; placeholder?: string; optional?: boolean }) {
  return (
    <FieldShell id={p.id} label={p.label} error={p.error} hint={p.hint} optional={p.optional}>
      <div className={`${s.box} ${s.phone} ${p.error ? s.invalid : ''} ${large ? s.large : ''}`}>
        <select className={s.cc} value={cc} onChange={(e) => onCc(e.target.value)} aria-label="Ländervorwahl">
          {countries.map((c) => <option key={c.cc} value={c.cc}>{c.label}</option>)}
        </select>
        <input
          id={p.id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          className={s.input}
          value={p.value}
          placeholder={p.placeholder ?? '0171 2345678'}
          onChange={(e) => p.onChange(e.target.value)}
          onBlur={p.onBlur}
          aria-invalid={!!p.error}
          aria-describedby={p.error || p.hint ? `${p.id}-msg` : undefined}
        />
      </div>
    </FieldShell>
  );
}

/** Bestätigungscode: ein echtes Eingabefeld (Einfügen und Autofill gehen), dargestellt als Kästchen. */
export function CodeInput({ id, value, onChange, error, length = 4, label = 'Bestätigungscode' }: { id: string; value: string; onChange: (v: string) => void; error?: string | null; length?: number; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [focus, setFocus] = useState(false);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className={s.field}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <div className={s.code} onClick={() => ref.current?.focus()}>
        {Array.from({ length }, (_, i) => {
          const active = focus && (i === value.length || (i === length - 1 && value.length === length));
          return (
            <div key={i} className={`${s.digit} ${active ? s.digitActive : ''} ${error ? s.invalid : ''}`} aria-hidden>
              {value[i] ?? ''}
            </div>
          );
        })}
        <input
          ref={ref}
          id={id}
          className={s.codeInput}
          value={value}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, length))}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-msg` : undefined}
        />
      </div>
      {error && <p className={s.error} id={`${id}-msg`} role="alert"><span aria-hidden className={s.errorIcon}>!</span>{error}</p>}
    </div>
  );
}

/** Kontrollkästchen mit Fehlertext (z. B. Zustimmung). */
export function Checkbox({ id, checked, onChange, error, children }: { id: string; checked: boolean; onChange: (v: boolean) => void; error?: string | null; children: ReactNode }) {
  return (
    <div className={s.field}>
      <label className={s.check} htmlFor={id}>
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-invalid={!!error} aria-describedby={error ? `${id}-msg` : undefined} />
        <span className={s.checkBox} aria-hidden>{checked && <Icon name="check-white-16" />}</span>
        <span className={s.checkText}>{children}</span>
      </label>
      {error && <p className={s.error} id={`${id}-msg`} role="alert"><span aria-hidden className={s.errorIcon}>!</span>{error}</p>}
    </div>
  );
}

/** Ein-/Aus-Schalter. */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`${s.switch} ${checked ? s.on : ''}`} onClick={() => onChange(!checked)}>
      <span className={s.knob} />
    </button>
  );
}

/** Minus/Plus-Zähler mit Grenzen; die Zahl lässt sich auch direkt eintippen. */
export function Stepper({ value, onChange, min, max, label }: { value: number; onChange: (v: number) => void; min: number; max: number; label: string }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = (raw: string) => {
    const n = parseInt(raw, 10);
    onChange(Number.isNaN(n) ? value : Math.min(max, Math.max(min, n)));
    setDraft(String(Number.isNaN(n) ? value : Math.min(max, Math.max(min, n))));
  };
  return (
    <div className={s.stepper} role="group" aria-label={label}>
      <button type="button" className={s.stepBtn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`${label} verringern`}>−</button>
      <input className={s.stepValue} inputMode="numeric" value={draft} aria-label={label} onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))} onBlur={(e) => commit(e.target.value)} />
      <button type="button" className={`${s.stepBtn} ${s.stepPlus}`} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`${label} erhöhen`}>+</button>
    </div>
  );
}

/** Schieberegler (natives range-Element, gestylt). */
export function Slider({ value, onChange, min, max, step = 1, label, valueText }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; label: string; valueText?: string }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      className={s.slider}
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      aria-valuetext={valueText}
      style={{ ['--pct' as string]: `${pct}%` }}
      onChange={(e) => onChange(+e.target.value)}
    />
  );
}

export type ChipOption = { label: string; icon?: string };

/** Chips zum Antippen; `multi` erlaubt mehrere. */
export function ChipSelect({ options, value, onChange, multi = false, label, error, id, size = 'md' }: { options: ChipOption[]; value: string[]; onChange: (v: string[]) => void; multi?: boolean; label: string; error?: string | null; id?: string; size?: 'md' | 'sm' | 'lg' }) {
  const toggle = (l: string) => onChange(multi ? (value.includes(l) ? value.filter((x) => x !== l) : [...value, l]) : [l]);
  return (
    <div className={s.chipField}>
      <div className={s.chips} role={multi ? 'group' : 'radiogroup'} aria-label={label} id={id} tabIndex={error ? -1 : undefined}>
        {options.map((o) => {
          const on = value.includes(o.label);
          return (
            <button key={o.label} type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={on} className={`${s.chip} ${s[size]} ${on ? s.chipOn : ''}`} onClick={() => toggle(o.label)}>
              {on ? <span className={s.chipIcon}><Icon name="check-b35f00-16" /></span> : o.icon && <span className={s.chipIcon}><Icon name={o.icon} /></span>}
              {o.label}
            </button>
          );
        })}
      </div>
      {error && <p className={s.error} role="alert"><span aria-hidden className={s.errorIcon}>!</span>{error}</p>}
    </div>
  );
}

/** Umschalter mit genau einer Auswahl. */
export function Segmented({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className={s.segmented} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={o === value} className={`${s.segment} ${o === value ? s.segmentOn : ''}`} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

/** Foto wählen und zuschneiden; liefert eine JPEG-Daten-URL. `shape`: rund für Profilfotos, quer (3:2) für Angebote. */
export function pickPhoto(onPick: (dataUrl: string) => void, onError: (msg: string) => void, { shape = 'quer' }: { shape?: Shape } = {}) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = () => {
    const file = input.files?.[0];
    if (!file) return;
    // HEIC hat unter Windows oft keinen Typ; ob der Browser es kann, zeigt erst das Laden.
    if (!file.type.startsWith('image/') && !/\.hei[cf]$/i.test(file.name)) return onError('Das ist kein Bild. Bitte wähle ein Foto (JPG oder PNG).');
    if (file.size > 15 * 1024 * 1024) return onError('Das Bild ist zu groß: höchstens 15 MB.');
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      openCrop({ img, shape, done: onPick });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      onError('Das Bild ließ sich nicht öffnen. Bitte als JPG oder PNG speichern.');
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };
  input.click();
}
