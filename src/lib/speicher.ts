/**
 * Manche Umgebungen (z. B. eine eingebettete Seite) sperren localStorage und sessionStorage.
 * Dann merkt sich der Prototyp alles nur, solange die Seite offen ist. Muss als Erstes geladen werden.
 */
function memory(): Storage {
  const m = new Map<string, string>();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    clear: () => m.clear(),
  };
}

for (const name of ['localStorage', 'sessionStorage'] as const) {
  try {
    window[name].setItem('around-test', '1');
    window[name].removeItem('around-test');
  } catch {
    Object.defineProperty(window, name, { value: memory(), configurable: true });
  }
}
