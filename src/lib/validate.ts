/**
 * Prüfregeln für alle Eingaben. Jede Regel gibt `null` (gültig) oder eine verständliche Fehlermeldung zurück.
 * Die Regeln sind bewusst großzügig: Was eine echte Person eingeben würde, soll durchgehen.
 */
export type Rule = (value: string) => string | null;

const letters = /\p{L}/u;

export const required = (label: string): Rule => (v) => (v.trim() ? null : `Bitte gib ${label} ein.`);

/** Vor- oder Nachname: Buchstaben, Leerzeichen, Bindestrich, Apostroph, Punkt. */
export const name: Rule = (v) => {
  const t = v.trim();
  if (!t) return 'Bitte gib einen Namen ein.';
  if (/\d/.test(t)) return 'Ein Name enthält keine Ziffern.';
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u.test(t)) return 'Bitte nur Buchstaben, Leerzeichen und Bindestriche verwenden.';
  if (t.replace(/[^\p{L}]/gu, '').length < 2) return 'Der Name ist zu kurz: mindestens 2 Buchstaben.';
  if (t.length > 50) return 'Der Name ist zu lang: höchstens 50 Zeichen.';
  return null;
};

/** Ort oder „PLZ Ort“, z. B. „66424 Homburg“. */
export const place: Rule = (v) => {
  const t = v.trim();
  if (!t) return 'Bitte gib einen Ort ein.';
  const plz = t.match(/^\d+/)?.[0];
  if (plz && plz.length !== 5) return 'Eine Postleitzahl hat 5 Ziffern.';
  if (!letters.test(t)) return plz ? 'Bitte gib zur Postleitzahl auch den Ort ein, z. B. „66424 Homburg“.' : 'Bitte gib einen Ort ein.';
  if (t.replace(/[^\p{L}]/gu, '').length < 2) return 'Der Ortsname ist zu kurz.';
  return null;
};

export const email: Rule = (v) => {
  const t = v.trim();
  if (!t) return 'Bitte gib deine E-Mail-Adresse ein.';
  if (!t.includes('@')) return 'In der E-Mail-Adresse fehlt das @-Zeichen.';
  const [local, domain, ...rest] = t.split('@');
  if (rest.length) return 'Eine E-Mail-Adresse hat nur ein @-Zeichen.';
  if (!local) return 'Vor dem @ fehlt etwas, z. B. „name@beispiel.de“.';
  if (/\s/.test(t)) return 'Eine E-Mail-Adresse enthält keine Leerzeichen.';
  if (!domain || !/^[\p{L}\d-]+(\.[\p{L}\d-]+)*\.\p{L}{2,}$/u.test(domain)) return 'Nach dem @ fehlt die Adresse, z. B. „beispiel.de“.';
  if (/\.\./.test(t) || local.startsWith('.') || local.endsWith('.')) return 'Die E-Mail-Adresse enthält einen Punkt an falscher Stelle.';
  return null;
};

export const password: Rule = (v) => {
  if (!v) return 'Bitte gib ein Passwort ein.';
  if (v.length < 8) return `Das Passwort ist zu kurz: noch ${8 - v.length} ${8 - v.length === 1 ? 'Zeichen' : 'Zeichen'} (mindestens 8).`;
  return null;
};

// ---------- Telefonnummern ----------

/** Ländervorwahlen mit erlaubter Länge der Rufnummer ohne führende 0. */
export const countries = [
  { cc: '49', label: 'DE +49', min: 6, max: 11 },
  { cc: '43', label: 'AT +43', min: 6, max: 13 },
  { cc: '41', label: 'CH +41', min: 9, max: 9 },
  { cc: '33', label: 'FR +33', min: 9, max: 9 },
  { cc: '352', label: 'LU +352', min: 6, max: 11 },
] as const;

export type PhoneResult = { ok: true; e164: string; mobile: boolean; pretty: string } | { ok: false; error: string };

/**
 * Versteht 0171 2345678, 0171/234 56 78, +49 171 2345678, 0049 (0)171-2345678 usw.
 * `cc` ist die gewählte Ländervorwahl, wenn die Nummer ohne + eingegeben wird.
 */
export function parsePhone(raw: string, cc = '49'): PhoneResult {
  const t = raw.trim();
  if (!t) return { ok: false, error: 'Bitte gib eine Telefonnummer ein.' };
  if (/[^\d\s()+/.\-–]/.test(t)) return { ok: false, error: 'Eine Telefonnummer enthält nur Ziffern, Leerzeichen und + / - ( ).' };
  let s = t.replace(/\(0\)/g, '').replace(/[\s()/.\-–]/g, '');
  if (s.lastIndexOf('+') > 0) return { ok: false, error: 'Das + darf nur ganz am Anfang stehen.' };
  if (s.startsWith('00')) s = '+' + s.slice(2);
  let country: string = cc;
  if (s.startsWith('+')) {
    const known = countries.find((c) => s.startsWith('+' + c.cc));
    if (!known) {
      const digits = s.slice(1);
      if (digits.length < 8) return { ok: false, error: `Die Nummer ist zu kurz: noch mindestens ${8 - digits.length} Ziffern.` };
      if (digits.length > 15) return { ok: false, error: 'Die Nummer ist zu lang: höchstens 15 Ziffern.' };
      return { ok: true, e164: s, mobile: true, pretty: s };
    }
    country = known.cc;
    s = s.slice(1 + known.cc.length);
  }
  if (s.startsWith('0')) s = s.slice(1);
  const rule = countries.find((c) => c.cc === country) ?? countries[0];
  if (!s) return { ok: false, error: 'Bitte gib die ganze Rufnummer ein.' };
  if (s.length < rule.min) return { ok: false, error: `Die Nummer ist zu kurz: noch mindestens ${rule.min - s.length} ${rule.min - s.length === 1 ? 'Ziffer' : 'Ziffern'}.` };
  if (s.length > rule.max) return { ok: false, error: `Die Nummer ist zu lang: ${s.length - rule.max} ${s.length - rule.max === 1 ? 'Ziffer' : 'Ziffern'} zu viel.` };
  const mobile =
    country === '49' ? /^1[567]/.test(s) : country === '33' ? /^[67]/.test(s) : country === '41' ? /^7/.test(s) : country === '43' ? /^6/.test(s) : /^6/.test(s);
  if (country === '49' && mobile && s.length < 10) return { ok: false, error: `Die Handynummer ist zu kurz: noch mindestens ${10 - s.length} ${10 - s.length === 1 ? 'Ziffer' : 'Ziffern'}.` };
  const national = '0' + s;
  const pretty = country === '49' ? `${national.slice(0, mobile ? 4 : national.length > 9 ? 5 : 4)} ${national.slice(mobile ? 4 : national.length > 9 ? 5 : 4)}` : `+${country} ${s}`;
  return { ok: true, e164: `+${country}${s}`, mobile, pretty };
}

/** Telefonnummer; mit `mobileOnly` nur Handynummern (für SMS und WhatsApp). */
export const phone = (cc = '49', mobileOnly = false): Rule => (v) => {
  const r = parsePhone(v, cc);
  if (!r.ok) return r.error;
  if (mobileOnly && !r.mobile) return cc === '49' ? 'Für SMS und WhatsApp brauchen wir eine Handynummer (beginnt mit 015, 016 oder 017).' : 'Für SMS und WhatsApp brauchen wir eine Handynummer.';
  return null;
};

/** E-Mail-Adresse oder Handynummer in einem Feld. */
export const emailOrPhone: Rule = (v) => {
  const t = v.trim();
  if (!t) return 'Bitte gib deine E-Mail-Adresse oder Handynummer ein.';
  if (!t.includes('@') && /^[+\d]/.test(t) && /\p{L}/u.test(t)) return 'Eine Handynummer enthält nur Ziffern.';
  if (t.includes('@') || /\p{L}/u.test(t)) return email(t);
  return phone('49', true)(t);
};

export const isEmail = (v: string) => v.includes('@');

// ---------- Zahlen und Daten ----------

/** Geburtsjahr: vierstellig, real und mindestens 18 Jahre. */
export const birthYear: Rule = (v) => {
  const t = v.trim();
  if (!t) return 'Bitte gib dein Geburtsjahr ein.';
  if (!/^\d+$/.test(t)) return 'Bitte nur Ziffern eingeben, z. B. 1958.';
  if (t.length < 4) return `Das Geburtsjahr hat 4 Ziffern, es fehlen noch ${4 - t.length}.`;
  if (t.length > 4) return 'Das Geburtsjahr hat nur 4 Ziffern.';
  const y = +t, now = new Date().getFullYear();
  if (y < now - 115) return `Bitte prüfe das Jahr: ${y} ist sehr lange her.`;
  if (y > now) return 'Dieses Jahr liegt in der Zukunft.';
  if (y > now - 18) return 'Für AROUND musst du mindestens 18 Jahre alt sein.';
  return null;
};

export const code = (length: number): Rule => (v) => {
  if (!v) return `Bitte gib den ${length}-stelligen Code ein.`;
  if (!/^\d+$/.test(v)) return 'Der Code besteht nur aus Ziffern.';
  if (v.length < length) return `Der Code ist zu kurz: noch ${length - v.length} ${length - v.length === 1 ? 'Ziffer' : 'Ziffern'}.`;
  return null;
};

/** Datum (yyyy-mm-dd aus <input type=date>), nicht in der Vergangenheit, höchstens 1 Jahr voraus. */
export const futureDate: Rule = (v) => {
  if (!v) return 'Bitte wähle ein Datum.';
  const d = new Date(v + 'T00:00');
  if (Number.isNaN(d.getTime())) return 'Bitte gib ein gültiges Datum ein.';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (d < today) return 'Das Datum liegt in der Vergangenheit.';
  const max = new Date(today);
  max.setFullYear(max.getFullYear() + 1);
  if (d > max) return 'Bitte höchstens ein Jahr im Voraus planen.';
  return null;
};

export const time: Rule = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? null : 'Bitte wähle eine Uhrzeit.');

/** Dezimalzahl mit Komma oder Punkt („13,90“). */
export const toNumber = (v: string) => (/^\d+([.,]\d{1,2})?$/.test(v.trim()) ? +v.trim().replace(',', '.') : NaN);

/** Gesetzlicher Mindestlohn je Jahr in Euro pro Stunde. */
/** Anzeigen laufen 30 Tage, deshalb zählt der Stand in 30 Tagen. */
const in30Days = () => new Date(Date.now() + 30 * 864e5);
export const minWage = (date = in30Days()) => (date.getFullYear() >= 2027 ? 14.6 : 13.9);
/** Minijob-Grenze pro Monat (gekoppelt an den Mindestlohn). */
export const minijobLimit = (date = in30Days()) => (date.getFullYear() >= 2027 ? 633 : 603);

/** Unter 18 ohne Ausbildung gilt der gesetzliche Mindestlohn nicht (§ 22 MiLoG). */
export const teenWage: Rule = (v) => (toNumber(v) > 0 && toNumber(v) < minWage() ? null : wage(v));
export const wage: Rule = (v) => {
  if (!v.trim()) return 'Bitte gib den Stundenlohn ein.';
  const n = toNumber(v);
  if (v.trim().startsWith('-') || n === 0) return 'Der Lohn muss über 0 liegen.';
  if (Number.isNaN(n)) return 'Bitte eine Zahl eingeben, z. B. 14,60.';
  const min = minWage();
  if (n < min) return min === 14.6 ? 'Bitte mindestens 14,60 € eintragen. Das ist der Mindestlohn ab 1. Januar 2027.' : `Der Mindestlohn liegt bei ${min.toFixed(2).replace('.', ',')} € pro Stunde.`;
  if (n > 200) return 'Bitte prüfe den Betrag: mehr als 200 € pro Stunde.';
  return null;
};

export const hoursPerWeek: Rule = (v) => {
  if (!v.trim()) return 'Bitte gib die Stunden pro Woche ein.';
  const n = toNumber(v);
  if (Number.isNaN(n)) return 'Bitte eine Zahl eingeben, z. B. 6.';
  if (n <= 0) return 'Mindestens eine halbe Stunde pro Woche.';
  if (n > 40) return 'Höchstens 40 Stunden pro Woche.';
  return null;
};

export const text = (label: string, min: number, max: number): Rule => (v) => {
  const t = v.trim();
  if (!t) return `Bitte gib ${label} ein.`;
  if (t.length < min) return `Bitte etwas ausführlicher: noch mindestens ${min - t.length} Zeichen.`;
  if (t.length > max) return `Bitte kürzer: ${t.length - max} Zeichen zu viel (höchstens ${max}).`;
  return null;
};

export const euro = (n: number) => n.toFixed(2).replace('.', ',') + ' €';

const weekdays = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const months = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
/** „Do, 22. April · 18:00 Uhr“ */
export function formatWhen(date: string, t?: string) {
  const d = new Date(date + 'T00:00');
  if (Number.isNaN(d.getTime())) return '';
  return `${weekdays[d.getDay()]}, ${d.getDate()}. ${months[d.getMonth()]}${t ? ` · ${t} Uhr` : ''}`;
}
