// Prüft den gebauten Prototyp (dist) so, wie er hinter dem Link läuft: eingebettet, einmal mit und einmal ohne Speicher.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { run } from './browser.mjs';
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg', svg: 'image/svg+xml' };
const srv = http.createServer(async (q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u.startsWith('/rahmen')) { r.setHeader('content-type', 'text/html'); return r.end(`<body style="margin:0"><iframe id="f" sandbox="${u.includes('mit') ? 'allow-scripts allow-same-origin' : 'allow-scripts'}" src="/x/index.html" style="border:0;width:100vw;height:100vh"></iframe>`); }
  try { const f = u.replace('/x/', ''); r.setHeader('content-type', types[f.split('.').pop()]); r.setHeader('access-control-allow-origin', '*'); r.end(await readFile(new URL('../dist/' + f, import.meta.url))); } catch { r.statusCode = 404; r.end(); }
}).listen(5390);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await run(['mit', 'ohne'], async (page, _url, art) => {
    {
      const err = [];
      page.removeAllListeners('pageerror'); page.on('pageerror', (e) => err.push(e.message));
      await page.goto('http://localhost:5390/rahmen-' + art);
      await wait(1200);
      const f = page.frames().find((x) => x.url().includes('/x/'));
      const click = async (t) => { const ok = await f.evaluate((t) => { const b = [...document.querySelectorAll('button,a,[role],[tabindex],[data-to]')].find((e) => (e.getAttribute('aria-label') || e.innerText || '').trim().includes(t)); b?.click(); return !!b; }, t); await wait(650); return ok; };
      const at = () => f.evaluate(() => location.hash);
      const log = [];
      for (const t of ['Beispielpersonen', 'Lena', 'Details ansehen', 'Zurück', 'Ja', 'Zurück', 'Termine', 'Mein Konto', 'Zurück']) log.push(`${t}:${await click(t)}→${await at()}`);
      const bilder = await f.evaluate(() => performance.getEntriesByType('resource').filter((e) => /jpg/.test(e.name)).length);
      console.log(art, 'Speicher\n ', log.join('\n  '), '\n  Bilder', bilder, 'Fehler', err);
    }
  }, 1);
} finally { srv.close(); process.exit(); }
