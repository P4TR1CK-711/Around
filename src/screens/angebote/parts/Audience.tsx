// „Für wen ist das Angebot?“ samt Altersangabe für Kinderangebote
import { Segmented, TextInput } from '../../../components/form/Fields';
import { dependsOn, type useForm } from '../../../components/form/useForm';
import type { Audience, Draft } from '../../../lib/store';
import type { Rule } from '../../../lib/validate';
import { Label } from './Text';
import s from './Audience.module.css';

export const audienceLabels: Record<Audience, string> = { erwachsene: 'Erwachsene', kinder: 'Kinder', gemeinsam: 'Jung & Alt' };
export const KIDS_NOTE = 'Für Kinderangebote prüfen wir das Führungszeugnis der Betreuenden.';

/** „Für Kinder · 6 bis 12 Jahre“, bei Angeboten für Erwachsene undefined. */
export const audienceText = (d: Draft) =>
  d.audience && d.audience !== 'erwachsene' && d.ages ? `Für ${d.audience === 'kinder' ? 'Kinder' : 'Jung und Alt'} · ${d.ages[0]} bis ${d.ages[1]} Jahre` : undefined;

export type AudienceValues = { audience: string; ageFrom: string; ageTo: string };
export const audienceValues = (d: Draft): AudienceValues => ({ audience: d.audience ?? 'erwachsene', ageFrom: String(d.ages?.[0] ?? 6), ageTo: String(d.ages?.[1] ?? 12) });

const age: Rule = (v) => {
  if (!v.trim()) return 'Bitte gib ein Alter ein.';
  return /^\d+$/.test(v.trim()) && +v <= 17 ? null : 'Bitte eine Zahl von 0 bis 17 eingeben.';
};
const forKids = (rule: (v: AudienceValues) => Rule) => dependsOn((v: AudienceValues) => (v.audience === 'erwachsene' ? null : rule(v)));
export const audienceRules = {
  ageFrom: forKids(() => age),
  ageTo: forKids(({ ageFrom }) => (v) => age(v) ?? (!age(ageFrom) && +v < +ageFrom ? 'Dieses Alter darf nicht kleiner sein als „Alter von“.' : null)),
};

/** Die Formularwerte so, wie sie im Entwurf stehen. */
export function withAudience<T extends AudienceValues>({ audience, ageFrom, ageTo, ...rest }: T) {
  const ages: [number, number] | undefined = audience === 'erwachsene' ? undefined : [+ageFrom, +ageTo];
  return { ...rest, audience: audience as Audience, ages };
}

type Form = Pick<ReturnType<typeof useForm<AudienceValues>>, 'values' | 'set' | 'field'>;

export function AudienceFields({ f }: { f: Form }) {
  const keys = Object.keys(audienceLabels) as Audience[];
  return (
    <>
      <Label>Für wen ist das Angebot?</Label>
      <Segmented label="Für wen ist das Angebot?" options={Object.values(audienceLabels)} value={audienceLabels[f.values.audience as Audience]}
        onChange={(v) => f.set('audience', keys.find((k) => audienceLabels[k] === v)!)} />
      {f.values.audience !== 'erwachsene' && (
        <>
          <div className={s.ages}>
            <TextInput {...f.field('ageFrom')} label="Alter von" inputMode="numeric" maxLength={2} suffix="Jahre" />
            <TextInput {...f.field('ageTo')} label="bis" inputMode="numeric" maxLength={2} suffix="Jahre" />
          </div>
          <p className={s.note}>{KIDS_NOTE}</p>
        </>
      )}
    </>
  );
}
