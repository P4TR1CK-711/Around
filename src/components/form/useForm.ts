import { useId, useRef, useState } from 'react';
import type { Rule } from '../../lib/validate';

type Values = Record<string, string>;

/** Regel, die von anderen Feldern abhängt, z. B. die Ländervorwahl: `dependsOn((v) => phone(v.cc))`. */
export type Dependent<T> = { dependsOn: (values: T) => Rule | null };
export const dependsOn = <T,>(f: (values: T) => Rule | null): Dependent<T> => ({ dependsOn: f });

/** Angefangene Eingaben je `draftKey`: Wer sich verklickt und zurückkommt, findet alles wieder vor. Passwörter ausgenommen. */
const DRAFTS = 'around-entwuerfe';
const load = (): [string, Values][] => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFTS) ?? '[]');
  } catch {
    return [];
  }
};
const drafts = new Map<string, Values>(load());
const keep = () => sessionStorage.setItem(DRAFTS, JSON.stringify([...drafts]));
export const clearDrafts = () => {
  drafts.clear();
  keep();
};

/**
 * Kleiner Formular-Helfer: Fehler erscheinen nach dem Verlassen eines Feldes oder beim Absenden,
 * verschwinden beim Korrigieren, und beim Absenden springt der Fokus zum ersten fehlerhaften Feld.
 */
export function useForm<T extends Values>(initial: T, rules: { [K in keyof T]?: Rule | Dependent<T> }, draftKey?: string) {
  const [values, setValues] = useState<T>(() => ({ ...initial, ...(draftKey ? drafts.get(draftKey) : undefined) }));
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const prefix = useId();
  const latest = useRef(values);
  latest.current = values;

  const check = (k: keyof T, v: T): string | null => {
    const r = rules[k];
    if (!r) return null;
    const rule = 'dependsOn' in r ? r.dependsOn(v) : (r as Rule);
    return rule ? rule(v[k]) : null;
  };

  const set = <K extends keyof T>(k: K, v: string) => {
    const next = { ...latest.current, [k]: v };
    latest.current = next;
    setValues(next);
    if (draftKey) {
      drafts.set(draftKey, 'passwort' in next ? { ...next, passwort: '' } : next);
      keep();
    }
  };

  const field = (k: keyof T) => ({
    id: `${prefix}-${String(k)}`,
    name: String(k),
    value: values[k],
    error: touched[k] ? check(k, values) : null,
    onChange: (v: string) => set(k, v),
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
  });

  /**
   * Prüft alles; bei Erfolg `onValid(values)`, sonst Fokus aufs erste fehlerhafte Feld.
   * Mit `only` nur diese Felder (ein Schritt von mehreren); die Eingaben bleiben dann gesichert.
   */
  const submit = (onValid: (v: T) => void, only?: (keyof T)[]) => {
    const keys = only ?? (Object.keys(rules) as (keyof T)[]);
    setTouched((t) => ({ ...t, ...Object.fromEntries(keys.map((k) => [k, true])) }) as Record<keyof T, boolean>);
    const bad = keys.find((k) => check(k, latest.current));
    if (bad === undefined) {
      if (draftKey && !only) {
        drafts.delete(draftKey);
        keep();
      }
      return onValid(latest.current);
    }
    setTimeout(() => document.getElementById(`${prefix}-${String(bad)}`)?.focus(), 0);
  };

  return { values, set, field, submit };
}
