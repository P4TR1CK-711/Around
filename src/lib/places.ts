/** Orte im Pilotgebiet mit Koordinaten, damit Entfernungen vom Wohnort der Person aus stimmen. */
const towns: [string, number, number][] = [
  ['Homburg-Erbach', 49.336, 7.323], ['Bischmisheim', 49.214, 7.053], ['St. Ingbert', 49.277, 7.117], ['Sankt Ingbert', 49.277, 7.117],
  ['Saarbrücken', 49.234, 6.997], ['Neunkirchen', 49.345, 7.18], ['Zweibrücken', 49.247, 7.36], ['Blieskastel', 49.236, 7.256], ['Bliesgau', 49.2, 7.25],
  ['Kirkel', 49.283, 7.233], ['Limbach', 49.311, 7.266], ['Bexbach', 49.349, 7.259], ['Erbach', 49.336, 7.323], ['Homburg', 49.32, 7.338],
];
const zips: Record<string, string> = { '66424': 'Homburg', '66386': 'St. Ingbert', '66450': 'Bexbach', '66440': 'Blieskastel', '66459': 'Kirkel', '66538': 'Neunkirchen', '66539': 'Neunkirchen', '66540': 'Neunkirchen', '66482': 'Zweibrücken' };

const find = (text: string) => {
  const zip = /\b\d{5}\b/.exec(text)?.[0];
  if (zip && !zips[zip] && !/^661[0-3]\d$/.test(zip)) return undefined;
  const t = text.toLowerCase();
  const hit = towns.find(([n]) => new RegExp(`(^|[^\\p{L}])${n.toLowerCase().replace('.', '\\.')}(?!\\p{L})`, 'u').test(t));
  return hit ?? towns.find(([n]) => n === (zip ? zips[zip] ?? 'Saarbrücken' : ''));
};

/** Liegt der Ort im Pilotgebiet? Leere Orte gelten als „noch nicht angegeben“ (true). */
export const inPilotArea = (ort: string) => !ort.trim() || !!find(ort);

/** Entfernung in km zwischen Wohnort und Treffpunkt, auf 0,1 gerundet. `near`: Strecke innerhalb desselben Orts. */
export function distance(ort: string, place: string, near: number): number {
  const a = find(ort) ?? find('Homburg')!, b = find(place) ?? find('Homburg')!;
  const local = 0.4 + (near % 2.4);
  if (a[1] === b[1] && a[2] === b[2]) return Math.round(local * 10) / 10;
  const rad = Math.PI / 180, x = (b[2] - a[2]) * rad * Math.cos(((a[1] + b[1]) / 2) * rad), y = (b[1] - a[1]) * rad;
  return Math.round((Math.hypot(x, y) * 6371 * 1.15 + local / 3) * 10) / 10;
}
