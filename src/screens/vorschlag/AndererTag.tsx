// 10b Handy der Person: anderer Tag
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { useForm } from '../../components/form/useForm';
import { addDays, longDate, timeText } from '../../lib/offers';
import { updateProposal } from '../../lib/store';
import { useNav } from '../../nav';
import { Note } from './parts/Note';
import { BackBar } from './parts/BackBar';
import base from './parts/base.module.css';
import { cx } from './parts/cx';
import { Deko } from './parts/Deko';
import { NoProposal } from './parts/NoProposal';
import { notForMe } from './parts/notForMe';
import { Page, Spacer } from './parts/Page';
import { PhonePill } from './parts/PhonePill';
import { useProposal, type Current } from './parts/useProposal';
import s from './AndererTag.module.css';

export const routes = { '10b-rolf-anderer-tag': notForMe(AndererTag) };

export default function AndererTag() {
  const c = useProposal();
  return c ? <Pick key={c.p.id} c={c} /> : <NoProposal />;
}

function Pick({ c: { p, person, offer, user, date } }: { c: Current }) {
  const { go } = useNav();
  const f = useForm({ pick: '0' }, {}, `tag-${p.id}`);
  const days = date
    ? [7, 14].map((n) => addDays(date, n)).map((d) => ({ title: longDate(d), sub: timeText(offer), date: d, week: undefined }))
    : ['Diese Woche', 'Nächste Woche'].map((w) => ({ title: w, sub: offer.regular ?? 'Termin nach Absprache', date: undefined, week: w }));
  const options = [...days, { title: `Bitte ruf mich an, ${user}`, sub: 'Wir finden zusammen einen Tag', date: undefined, week: undefined }];
  const picked = +f.values.pick;
  const call = picked === options.length - 1;
  const take = () =>
    f.submit(() => {
      const o = options[picked];
      // Ohne festen Termin merkt sich `reasons` die gewünschte Woche
      updateProposal(p.id, call ? { status: 'anruf', callback: true } : { status: 'zugesagt', date: o.date ?? p.date, moved: !!o.date, reasons: o.week ? [o.week] : undefined });
      go('11-rolf-du-bist-dabei');
    });
  const title = date ? 'Kein Problem! Welcher Tag passt dir besser?' : 'Kein Problem! Wann passt es dir?';
  return (
    <Page bg="var(--weiss)" gap={16}>
      <Deko tone="orange" />
      <PhonePill person={person} />
      <BackBar label="Zurück" />
      <p className={cx(base.line, s.title)}>{title}</p>
      <p className={cx(base.line, s.text)}>{user} bekommt Bescheid.</p>
      <div role="radiogroup" aria-label={title} className={s.list}>
        {options.map((o, i) => (
          <button key={o.title} type="button" role="radio" aria-checked={i === picked} className={cx(s.option, i === picked ? s.selected : s.other)} onClick={() => f.set('pick', String(i))}>
            <span className={cx(s.iconBox, i === picked ? s.iconBoxOn : s.iconBoxOff)}>
              <span className={s.icon}>
                <Icon name={i === options.length - 1 ? (i === picked ? 'phone-white-16' : 'phone-b35f00-26') : i === picked ? 'cal-white-26' : 'cal-b35f00-26'} />
              </span>
            </span>
            <span className={s.optionText}>
              <span className={s.optionTitle}>{o.title}</span>
              {o.sub && <span className={s.optionSub}>{o.sub}</span>}
            </span>
          </button>
        ))}
      </div>
      {!call && options[picked].date && <Note icon={{ name: 'info-b35f00-20', size: 20 }}>Der Anbieter bestätigt den Tag noch.</Note>}
      <Spacer />
      <Button kind="primary" className={base.stretch} to="11-rolf-du-bist-dabei" onClick={take}>{call ? `${user} soll anrufen` : date ? 'Diesen Tag nehmen' : 'Passt so'}</Button>
    </Page>
  );
}
