import { addDays } from '../../../lib/offers';

const esc = (t: string) => t.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
const stamp = (date: string, time: string) => `${date.replace(/-/g, '')}T${time.replace(':', '')}00`;

/** Termin als .ics-Datei herunterladen. Ohne Uhrzeit als ganzer Tag. */
export function downloadIcs({ id, title, place, date, time, end }: { id: string; title: string; place: string; date: string; time?: string; end?: string }) {
  // Ohne Ende: eine Stunde
  const until = time && (end ?? `${String(Math.min(23, +time.slice(0, 2) + 1)).padStart(2, '0')}:${time.slice(3)}`);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AROUND//Prototyp//DE', 'BEGIN:VEVENT',
    `UID:${id}@around.app`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    ...(time && until
      ? [`DTSTART:${stamp(date, time)}`, `DTEND:${stamp(date, until)}`]
      : [`DTSTART;VALUE=DATE:${date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${addDays(date, 1).replace(/-/g, '')}`]),
    `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'around-termin.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
