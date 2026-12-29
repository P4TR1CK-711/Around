import lenaPhoto from '../assets/images/0c54a484b7.jpg';
import rolfPhoto from '../assets/images/1ef0fb39cb.jpg';
import { activePerson, addressOf, displayName, firstName, genitive, getState, type Person } from './store';

/**
 * Die Beispieltexte sprechen von „Papa Rolf“ und „Lena“. `fill` setzt dafür immer die Person ein,
 * für die gerade gesucht wird, und den Namen aus dem eigenen Profil.
 */

/** Rundes Initialen-Bild als Ersatz, wenn es kein Foto gibt. */
export function avatar(name: string, bg = '#efeaf9', fg = '#6a4fb3') {
  const initials = name.trim().split(/\s+/).map((p) => p[0] ?? '').join('').slice(0, 2).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${bg}"/><text x="50" y="50" dy=".35em" text-anchor="middle" font-family="Figtree Variable, Segoe UI, sans-serif" font-weight="700" font-size="40" fill="${fg}">${initials.replace(/[<&>]/g, '')}</text></svg>`;
  let bin = '';
  new TextEncoder().encode(svg).forEach((b) => (bin += String.fromCharCode(b)));
  return 'data:image/svg+xml;base64,' + btoa(bin);
}

export const photoOf = (p: Person) => p.photo || avatar(p.name || '+', '#fff1e0', '#a35500');
export const userPhoto = () => {
  const { user } = getState();
  return user.photo || (user.vorname ? avatar(user.vorname) : lenaPhoto);
};

export function fill(text: string): string {
  const { user } = getState();
  const p = activePerson();
  if (p && text === rolfPhoto) return photoOf(p);
  if (text === lenaPhoto) return userPhoto();
  if (text.length > 400 || text.startsWith('data:') || text.startsWith('/')) return text;
  let t = text;
  if (user.kontakt) t = t.replace(/lena\.schneider@mail\.de/g, user.kontakt);
  if (p && p.id !== 'rolf') {
    const name = firstName(p.name) || 'die Person';
    t = t
      .replace(/Rolf Becker/g, p.name)
      .replace(/Papa Rolf(, 66)?/g, (_, a) => displayName(p) + (a && p.age ? `, ${p.age}` : ''))
      .replace(/Rolf, 66 Jahre/g, p.age ? `${name}, ${p.age} Jahre` : name)
      .replace(/\bRolfs\b/g, genitive(name))
      .replace(/\bRolf\b/g, name)
      .replace(/\bPapa\b/g, addressOf(p))
      .replace(/around\.app\/(ja|r)\/rolf/g, (_, k) => `around.app/${k}/${name.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}`);
  }
  const u = firstName(user.vorname);
  if (u) t = t.replace(/Lena (Bauer|Schneider)/g, user.vorname).replace(/\bLena, 36\b/g, u).replace(/\bLenas\b/g, genitive(u)).replace(/\bLena\b/g, u);
  return t;
}

const proxies = new WeakMap<object, unknown>();

/** Wickelt Daten so ein, dass jeder gelesene Text frisch durch `fill` läuft. Wird vom Vite-Plugin für src/data/** benutzt. */
export function live<T>(value: T): T {
  if (typeof value !== 'object' || value === null) return value;
  const hit = proxies.get(value);
  if (hit) return hit as T;
  const proxy = new Proxy(value as object, {
    get(target, key, receiver) {
      const v = Reflect.get(target, key, receiver);
      if (typeof v === 'string') return fill(v);
      if (typeof v === 'object' && v !== null) return live(v);
      return v;
    },
  });
  proxies.set(value, proxy);
  return proxy as T;
}
