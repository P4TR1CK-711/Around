import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Macht die Beispieldaten in src/data/** "live": Jeder exportierte Wert wird mit `live()` umhüllt,
 * damit Namen, Kontaktdaten und Fotos, die im Prototyp eingegeben werden, überall erscheinen.
 * Aus `export const x = ...` wird `const x = ...` plus `export { x$live as x }`; Verweise innerhalb der Datei bleiben unverändert.
 */
function liveData(): Plugin {
  return {
    name: 'around-live-data',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0];
      // Angebote sind feste Fakten (Orte, Titel) und werden nie umgeschrieben.
      if (!/[\\/]src[\\/]data[\\/].*\.ts$/.test(file) || /[\\/]data[\\/]offers[\\/]/.test(file)) return;
      const names: string[] = [];
      const body = code.replace(/^export const (\w+)/gm, (_, n: string) => (names.push(n), `const ${n}`));
      if (!names.length) return;
      const tail = names.map((n) => `const ${n}$live = __live(${n});\nexport { ${n}$live as ${n} };`).join('\n');
      return { code: `import { live as __live } from '/src/lib/live.ts';\n${body}\n${tail}\n`, map: null };
    },
  };
}

// Relative Pfade: Der gebaute Prototyp läuft auch in einem Unterordner. Schrift wird eingebettet.
export default defineConfig({ base: './', build: { assetsInlineLimit: (file) => (file.endsWith('.woff2') ? true : undefined), rolldownOptions: { output: { entryFileNames: 'assets/app.js', assetFileNames: 'assets/[name][extname]' } } }, plugins: [liveData(), react()], server: { port: 5173 } });
