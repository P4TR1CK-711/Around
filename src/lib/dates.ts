const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (date: string, n: number) => { const d = new Date(date + 'T00:00'); d.setDate(d.getDate() + n); return iso(d); };
export const today = () => iso(new Date());

const holidays = ['12-24', '12-25', '12-26', '12-31', '01-01', '05-01', '10-03'];
/** Datum in so vielen Tagen; Feiertagen weicht es um eine Woche aus. */
export const dateIn = (days: number) => {
  let d = addDays(today(), days);
  while (holidays.includes(d.slice(5))) d = addDays(d, 7);
  return d;
};
