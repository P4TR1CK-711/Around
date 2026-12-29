/** Lesbarkeit aus B1: Textgröße, starke Kontraste, Vorlesen. Gilt für die ganze App und bleibt gespeichert. */
import './readability.css';

export type Schrift = 'klein' | 'normal' | 'gross' | 'sehrgross';
export type Readability = { schrift: Schrift; kontrast: boolean; vorlesen: boolean };

const KEY = 'around-lesbar';

export function getReadability(): Readability {
  const base: Readability = { schrift: 'normal', kontrast: false, vorlesen: false };
  try {
    return { ...base, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Readability>) };
  } catch {
    return base;
  }
}

/** Gespeicherte Einstellungen auf die Seite anwenden (beim Start der App aufrufen). */
export function applyReadability(r: Readability = getReadability()) {
  const root = document.documentElement;
  root.dataset.schrift = r.schrift;
  if (r.kontrast) root.dataset.kontrast = 'an';
  else delete root.dataset.kontrast;
}

export function setReadability(patch: Partial<Readability>) {
  const next = { ...getReadability(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Ohne Speicher gilt die Einstellung nur bis zum Neuladen.
  }
  applyReadability(next);
  return next;
}

// Mit „Texte vorlesen lassen“ wird jeder neue Screen vorgelesen.
addEventListener('hashchange', () => {
  if (!getReadability().vorlesen) return;
  setTimeout(() => speak(document.querySelector<HTMLElement>('[data-screen]')?.innerText.slice(0, 900) ?? ''), 500);
});

/** Vorlesen, sofern der Browser das kann. Gibt `false` zurück, wenn nicht. */
export function speak(text: string) {
  if (!('speechSynthesis' in window)) return false;
  speechSynthesis.cancel();
  if (text) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    speechSynthesis.speak(u);
  }
  return true;
}
